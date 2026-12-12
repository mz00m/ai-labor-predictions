import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hasActivityData } from "./occupation-activity";
import { scoreAllOccupations, scoreOccupation, type EnrichedOccupation } from "./occupation-risk";

const read = (file: string) => JSON.parse(readFileSync(`src/data/${file}.json`, "utf8"));
const raw: EnrichedOccupation[] = read("enriched-occupations").occupations;
const model = read("risk/occupation-risk");
const rated = scoreAllOccupations(raw);

describe("JobsData detailed model", () => {
  it("reproduces all scores and job classifications from the current activities", () => {
    expect(rated).toEqual(model.occupations);
    expect(rated.every(hasActivityData)).toBe(true);
    expect(rated.filter(row => row.onetCoverage < 1)).toHaveLength(18);
    for (const o of rated) {
      expect(o.netRisk100).toEqual(Math.round(
        3 * o.technicalExposure + 2 * o.adoptionSpeed + 1.5 * (10 - o.adaptability)
        + 1.5 * (10 - o.demandElasticity) + 2 * (10 - o.complementarity),
      ));
      expect(o.pctHighRiskTime + o.pctMediumRiskTime + o.pctLowRiskTime).toBeCloseTo(100);
    }
  });

  it("withholds scores for missing or insufficient task coverage, keeping every title", () => {
    const excluded = raw.filter(o => !hasActivityData(o));
    expect(excluded.filter(o => o.jobs)).toHaveLength(12);
    expect(excluded.map(o => o.slug)).toEqual(model.unrated.map((o: { slug:string }) => o.slug));
    expect(rated.length + model.unrated.length).toBe(raw.length);
    expect(new Set([...rated, ...excluded].map(o => o.slug)).size).toBe(342);
    for (const o of excluded) {
      expect(() => scoreOccupation(o, { payPercentile: () => 0.5 })).toThrow(/Missing occupation inputs/);
    }
  });

  it("checks the worker-facing example, score and classifier assumptions separately", () => {
    const teachers = rated.find(r => r.slug === "kindergarten-and-elementary-school-teachers");
    expect(teachers?.onetCodes.slice().sort()).toEqual(["25-2012.00", "25-2021.00"]);
    expect(teachers?.archetype).toBe("reorganize");
    expect(rated.find(r => r.slug === "registered-nurses")?.netRisk100).toBe(48);
    expect(rated.find(r => r.slug === "architects")?.onetCode).toBe("17-1011.00");
    // Revisit the limitation reported on /map if this threshold becomes active.
    expect(raw.filter(o => o.tasks.length && o.taskComposition["physical-manual"]
      + o.taskComposition.interpersonal >= 0.3)).toHaveLength(0);
  });
});
