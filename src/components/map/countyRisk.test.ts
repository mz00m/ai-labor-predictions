import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contactByGroup, countyContact, largestModelDifference, type AlternativeModel, countyDetailUrl, nationalGroupShares, nationalResidentShare } from "./countyRisk";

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
    expect(jobs).toHaveLength(329);
    expect(shares.healthcare).toBeCloseTo(2460300 / 12798300, 10);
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
    expect(allegheny.archetypeMix["automation-risk"] * 100).toBeCloseTo(43.6, 1);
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
    expect(nationalResidentShare(rows)).toBeCloseTo(0.40039925, 7);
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

describe("two models for the same Census residents", () => {
  const comparison: AlternativeModel = read("risk/county-comparison");
  const source = read("regional/county-occupation-employment");
  const groups = comparison.groups;
  it("uses the same Census vintage and reconstructs the second estimate for all areas", () => {
    expect(comparison.sourceSha256).toBe(source.sourceSha256);
    expect(groups).toHaveLength(21);
    expect(groups.flatMap(g => g.categories).sort()).toEqual(Object.keys(shares).sort());
    expect(Object.keys(comparison.countyShares)).toHaveLength(source.counties.length);
    const rates = new Map(groups.flatMap(g => g.categories.map(c => [c, g.share] as const)));
    let total = 0, flagged = 0;
    for (const row of source.counties) {
      let estimate = 0;
      for (const g of row.occupationGroups) estimate += g.employment * rates.get(g.slug)!;
      expect(row.imputedDetailedOccupations).toBeUndefined();
      expect(comparison.countyShares[row.fips], row.fips).toBeCloseTo(estimate / row.totalEmployment, 7);
      if (row.stateFips !== "72") {
        total += row.totalEmployment;
        flagged += estimate;
      }
    }
    expect(comparison.usShare).toBeCloseTo(flagged / total, 7);
    expect(comparison.countyShares["42003"]).toBeCloseTo(0.19218158, 7);
  });

  it("reunites split Census groups and finds the biggest effect on the local share", () => {
    const local = [
      { slug: "it", employment: 40, automationJobs: 8 },
      { slug: "math", employment: 10, automationJobs: 10 },
      { slug: "sales", employment: 1, automationJobs: 1 },
    ];
    const estimates = [
      { categories: ["it", "math"], label: "Combined", share: 0.4 },
      { categories: ["sales"], label: "Sales", share: 0 },
    ];
    expect(largestModelDifference(local, estimates)).toEqual({
      label: "Combined", people: 50, primary: 0.36, alternative: 0.4, difference: 2,
    });
    expect(largestModelDifference([], estimates)).toBeUndefined();
    const example = source.counties.find((row: { fips: string }) => row.fips === "42003");
    expect(largestModelDifference(example.occupationGroups, groups)).toMatchObject({
      people: 52187, primary: 1, alternative: 0.15135398214101647,
    });
  });
});

describe("working conditions within flagged jobs", () => {
  it("conditions on flagged titles, includes ties and keeps unknowns separate", () => {
    const titles = [2, 4, 2, 60].map((jobs, i) => ({
      slug: String(i), category: "a", jobs, archetype: i === 3 ? "grow" : "automation-risk",
    }));
    const groups = contactByGroup(titles, { "0": { proximity: { pct: 50 } }, "1": { proximity: { pct: 49.9 } } });
    expect(groups).toEqual({ a: { close: 0.25, unknown: 0.25 } });
    expect(countyContact([{ slug: "a", automationJobs: 0 }], groups)).toBeNull();
    expect(countyContact([{ slug: "a", automationJobs: 0.2 }, { slug: "missing", automationJobs: 0.2 }], groups))
      .toEqual({ close: 12.5, unknown: 62.5 });
  });
  it("uses fractional flagged weights in every county and keeps the headline denominator separate", () => {
    const groups = contactByGroup(jobs, read("risk/work-context").bySlug);
    for (const row of read("regional/county-occupation-employment").counties) {
      const mix = countyContact(row.occupationGroups, groups);
      if (!mix) continue;
      expect(mix.close + mix.unknown).toBeLessThanOrEqual(100.00001);
      if (row.fips === "42003") {
        expect(mix.close).toBeCloseTo(11.108642, 5);
        expect(mix.unknown).toBeCloseTo(4.272547, 5);
      }
    }
  });
});
