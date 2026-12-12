import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { matchActivities, type MatrixLine, type OnetOccupation } from "./occupation-match";
import { computeTaskComposition, WORK_ACTIVITY_TO_CATEGORY } from "./work-activity-mapping";

function line(code: string, jobs: number, exposure = "Low"): MatrixLine {
  return { code, jobs, exposure };
}

function source(value: number): OnetOccupation {
  return {
    title: "Example occupation",
    tasks: ["Example statement"],
    ratings: new Map([["4.A.3.b.6", { name: "Documenting/Recording Information", importance: value }]]),
  };
}

describe("BLS employment to O*NET activities", () => {
  it("uses linked employment to weight activities, excluding unreported ratings from the whole blend", () => {
    const first = source(2);
    first.ratings.set("4.A.3.b.2", { name: "Drafting", importance: 5 });
    const result = matchActivities(
      [line("25-2012", 100), line("25-2021", 300, "High"), line("25-2059", 100)],
      new Map([["25-2012.00", first], ["25-2021.00", source(5)]]),
    );
    expect(result.onetCoverage).toBe(0.8);
    expect(result.onetCodes).toEqual(["25-2012.00", "25-2021.00"]);
    expect(result.onetCode).toBe("");
    expect(result.onetTasks).toEqual([]);
    expect(result.tasks).toEqual([
      { name: "Documenting/Recording Information", importance: 4.25, category: "information-processing" },
    ]);
    expect(result.blsAiExposure).toBeUndefined();
  });

  it("declines a specialty match and does not invent ratings below half of linked employment", () => {
    const records = new Map([["25-2059.01", source(5)], ["25-2051.00", source(2)]]);
    const result = matchActivities([line("25-2059", 101), line("25-2051", 99)], records);
    expect(result.onetCoverage).toBe(0.495);
    expect(result.tasks).toEqual([]);
    expect(result.taskComposition).toEqual({});
    expect(result.onetCodes).toEqual([]);
    expect(result.blsAiExposure).toBe("Low");
    const atHalf = matchActivities([line("25-2059", 100), line("25-2051", 100)], records);
    expect(atHalf.onetCodes).toEqual(["25-2051.00"]);
    expect(atHalf.onetCode).toBe("25-2051.00");
    expect(matchActivities([], records).onetCoverage).toBe(0);
  });

  it("stops on duplicate codes and unknown or invalid activities", () => {
    const repeated = line("25-2012", 100);
    expect(() => matchActivities([repeated, repeated], new Map())).toThrow(/repeated/);
    expect(() => computeTaskComposition([{ elementId: "bad", importance: 1 }])).toThrow();
    expect(() => computeTaskComposition([{ elementId: "4.A.3.b.6", importance: 7 }])).toThrow();
    expect(WORK_ACTIVITY_TO_CATEGORY["4.A.3.b.2"]).toBe("technical-specialized");
    expect(WORK_ACTIVITY_TO_CATEGORY["4.A.3.b.6"]).toBe("information-processing");
  });
});

// Read as JSON to avoid bundling the large activity table during test collection.
const { occupations }: typeof import("../../src/data/enriched-occupations.json") = JSON.parse(
  readFileSync("src/data/enriched-occupations.json", "utf8"),
);
const lines: Record<string, { slug: string; jobs: number; exposure: string }> = JSON.parse(
  readFileSync("src/data/bls-occupation-crosswalk.json", "utf8"),
).bySoc;
const profiles = new Map(occupations.map(job => [job.slug, job]));

describe("published 2025 matrix and O*NET 31.0", () => {
  it("repairs false task matches, preserves exact employment weights and omits suppressed ratings", () => {
    expect(profiles.get("architects")?.onetCode).toBe("17-1011.00");
    expect(profiles.get("architects")?.blsAiExposure).toBe("High");
    expect(profiles.get("teacher-assistants")).toMatchObject({
      blsCodes: ["25-9045"], onetCodes: [], tasks: [], blsAiExposure: "High",
    });
    expect(profiles.get("retail-sales-workers")?.onetCodes).toEqual(["41-2022.00", "41-2031.00"]);
    const teachers = profiles.get("kindergarten-and-elementary-school-teachers")!;
    expect(teachers.onetCodes).toEqual(["25-2012.00", "25-2021.00"]);
    const documentation = teachers.workActivities.find(a => a.elementId === "4.A.3.b.6");
    expect(documentation?.importance).toBeCloseTo((111200 * 3.41 + 1419300 * 3.39) / 1530500, 4);
    expect(profiles.get("aerospace-engineers")?.workActivities.some(a => a.elementId === "4.A.3.b.1")).toBe(false);
  });

  it("reconciles every profile, SOC, coverage denominator, official exposure and task blend", () => {
    expect(profiles.size).toBe(342);
    expect(Object.keys(lines)).toHaveLength(605);
    expect(occupations.flatMap(job => job.blsCodes).sort()).toEqual(Object.keys(lines).sort());
    expect(occupations.filter(job => job.tasks.length)).toHaveLength(329);
    for (const job of occupations) {
      const linked = job.blsCodes.map(code => lines[code]);
      const covered = job.onetCodes.map(code => lines[code.slice(0, 7)]);
      expect([...linked, ...covered].every(line => line.slug === job.slug)).toBe(true);
      const total = linked.reduce((sum, line) => sum + line.jobs, 0);
      expect(Math.abs((job.jobs || 0) - total)).toBeLessThanOrEqual(200);
      const categories = new Set(linked.map(line => line.exposure));
      expect(job.blsAiExposure).toBe(categories.size === 1 ? linked[0].exposure : undefined);
      if (job.onetCoverage < 0.5) {
        expect(job.workActivities).toEqual([]);
        expect(job.tasks).toEqual([]);
        expect(job.taskComposition).toEqual({});
        continue;
      }
      expect(job.onetCoverage).toBe(covered.reduce((sum, line) => sum + line.jobs, 0) / total);
      expect(job.workActivities.length).toBeGreaterThanOrEqual(40);
      expect(job.taskComposition).toEqual(computeTaskComposition(job.workActivities));
      expect(job.tasks).toEqual(job.workActivities.slice(0, 15).map(({ name, category, importance }) =>
        ({ name, category, importance })));
    }
  });
});
