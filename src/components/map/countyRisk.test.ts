import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { countyDetailUrl, nationalGroupShares, nationalResidentShare } from "./countyRisk";

const read = (file: string) => JSON.parse(readFileSync(`src/data/${file}.json`, "utf8"));
const jobs = read("risk/occupation-risk").occupations;
const shares = nationalGroupShares(jobs);

describe("county job details", () => {
  it("preserves leading zeroes and rejects malformed county codes", () => {
    expect(countyDetailUrl("42003")).toBe("/data/county-jobs/42.json");
    expect(countyDetailUrl("01001")).toBe("/data/county-jobs/01.json");
    expect(countyDetailUrl("72001")).toBe("/data/county-jobs/72.json");
    for (const id of [null, "", "42", "4200", "420003", "42/03", "4200x"]) {
      expect(countyDetailUrl(id)).toBeNull();
    }
  });

  it("weights occupations by employment and distinguishes zero risk share from missing employment", () => {
    expect(nationalGroupShares([])).toEqual({});
    expect(nationalGroupShares([
      { category: "a", jobs: 3, archetype: "automation-risk" },
      { category: "a", jobs: 7, archetype: "grow" },
      { category: "b", jobs: 10, archetype: "reorganize" },
      { category: "c", jobs: 0, archetype: "automation-risk" },
    ])).toEqual({ a: 0.3, b: 0 });
  });

  it("uses the national occupation mix for each job group", () => {
    expect(jobs).toHaveLength(342);
    expect(shares.healthcare).toBeCloseTo(1042000 / 18144500, 10);
    expect(shares.sales).toBe(0);
    expect(shares["business-and-financial"]).toBe(1);
    expect(shares.military).toBeUndefined();
    expect(Object.values(shares).every(value => value >= 0 && value <= 1)).toBe(true);
  });

  it("reconciles every county headline with the model's fractional group counts", () => {
    type County = {
      fips: string;
      totalEmployment: number;
      archetypeMix: { "automation-risk": number };
      occupationGroups: { slug: string; employment: number; automationJobs: number }[];
    };
    const counties: County[] = read("regional/county-occupation-employment").counties;
    const summary: Pick<County, "fips" | "archetypeMix">[] = read("risk/county-risk").counties;
    const headlines = new Map(summary.map(row => [row.fips, row.archetypeMix["automation-risk"]]));
    expect(counties).toHaveLength(3222);
    expect(headlines.size).toBe(counties.length);
    const allegheny = counties.find(c => c.fips === "42003")!;
    expect(allegheny.totalEmployment).toBe(636141);
    expect(allegheny.archetypeMix["automation-risk"] * 100).toBeCloseTo(39.0, 1);
    for (const county of counties) {
      const { occupationGroups, totalEmployment, archetypeMix } = county;
      expect(headlines.get(county.fips), county.fips).toBe(archetypeMix["automation-risk"]);
      // National splits of combined ACS groups can round up or down by
      // less than one worker, including rounding small estimates to zero.
      const consistent = occupationGroups.every(g =>
        Math.abs(g.automationJobs - g.employment * shares[g.slug]) < 1.00005,
      );
      expect(consistent, county.fips).toBe(true);
      const flagged = occupationGroups.reduce((sum, group) => sum + group.automationJobs, 0);
      // The source stores fractional worker estimates to 4 decimal places
      // and the county share to 8. Allow half a unit per rounded value.
      const tolerance = occupationGroups.length * 0.00005 + totalEmployment * 0.000000005;
      expect(Math.abs(flagged - totalEmployment * archetypeMix["automation-risk"]), county.fips)
        .toBeLessThanOrEqual(tolerance);
    }
  });
});

describe("county profile data safeguards", () => {
  it("keeps the civilian comparison weighted by residents across the 50 states and D.C.", () => {
    const rows: { stateFips: string; totalEmployment: number; archetypeMix: Record<string, number> }[] = read("risk/county-risk").counties;
    const us = rows.filter(r => r.stateFips !== "72");
    const total = us.reduce((n, r) => n + r.totalEmployment, 0);
    expect(us).toHaveLength(3144);
    expect(total).toBe(161297155);
    expect(nationalResidentShare(rows)).toBeCloseTo(0.36163866, 7);
  });

  it("withholds incorrectly matched activity data without blocking corrected codes", async () => {
    const { hasActivityMismatch } = await import("@/lib/occupation-activity");
    expect(hasActivityMismatch("teacher-assistants", "31-9091.00")).toBe(true);
    expect(hasActivityMismatch("teacher-assistants", "25-9042.00")).toBe(false);
    expect(hasActivityMismatch("dental-assistants", "31-9091.00")).toBe(false);
    expect(hasActivityMismatch("architects", "15-1241.00")).toBe(true);
    expect(hasActivityMismatch("computer-network-architects", "15-1241.00")).toBe(false);
  });
});
