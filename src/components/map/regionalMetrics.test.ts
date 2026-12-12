import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { comparePlaces, metricFor, modelScore, type Place } from "./regionalMetrics";
import { createMapScale } from "./mapScale";

const json = (name: string) => JSON.parse(readFileSync("src/data/" + name + ".json", "utf8"));
type ModelRow = {
  cbsa: string;
  title: string;
  sectors: Place["groups"];
  totalEmployment: number;
  fullEmployment: number;
  matchedEmployment: number;
  weightedNetRisk100: number;
  weightedNetRisk100Full: number;
  archetypeMix: Record<string, number>;
};
const metros = json("regional/msa-summary");
const states = json("risk/state-risk");
const counties = json("risk/county-risk");
const areas: ModelRow[] = metros.areas;
const byId = new Map(areas.map(m => [m.cbsa, m]));
function metroPlace(id: string) {
  const m = byId.get(id)!;
  return { id, name: m.title, base: m.matchedEmployment, total: m.totalEmployment, score: modelScore(m), groups: m.sectors };
}

describe("regional model and comparisons", () => {
  it("keeps model inputs in sync across summary and drill-down files", () => {
    const model = json("risk/occupation-risk").generatedAt;
    expect(json("risk/sector-risk").generatedAt).toBe(model);
    const aggregated = json("regional/cbsa-summary");
    expect(aggregated.year).toBe(counties.year);
    for (const file of [states, metros, counties, aggregated]) expect(file.modelGeneratedAt).toBe(model);
    for (const name of ["county", "msa"]) {
      const filename = name + "-occupation-employment.json";
      const source = readFileSync("src/data/regional/" + filename);
      expect(JSON.parse(source.toString()).modelGeneratedAt).toBe(model);
      expect(source.equals(readFileSync("public/data/" + filename))).toBe(true);
    }
  });
  it("keeps county employment margins separate from the modeled share gap", () => {
    type County = {
      fips: string; name: string; weightedNetRisk100: number; totalEmployment: number; employmentMoe: number;
      occupationGroups: { slug: string; automationJobs: number }[];
    };
    const data: County[] = json("regional/county-occupation-employment").counties;
    const place = (id: string): Place => {
      const r = data.find(c => c.fips === id)!;
      return {
        id, name: r.name, score: modelScore(r), total: r.totalEmployment, base: r.totalEmployment,
        employmentMoe: r.employmentMoe,
        groups: r.occupationGroups.map(g => ({ category: g.slug, automationJobs: g.automationJobs })),
      };
    };
    const a = place("42003"), b = place("42101");
    expect([a.total, a.employmentMoe, b.total, b.employmentMoe]).toEqual([636141, 3249, 746803, 6188]);
    const result = comparePlaces(a, b);
    expect(result.difference).toBeCloseTo(3.475544, 5);
    expect(result.rows.reduce((sum, row) => sum + row.points, 0)).toBeCloseTo(result.difference, 10);
    expect(comparePlaces({ ...a, employmentMoe: undefined }, b)).toEqual(result);
  });
  it("reconciles direct and expanded employment for every state and metro", () => {
    for (const r of [...states.states, ...areas] as ModelRow[]) {
      expect(r.matchedEmployment).toBeGreaterThan(0);
      expect(r.fullEmployment).toBeGreaterThanOrEqual(r.matchedEmployment);
      expect(r.fullEmployment).toBeLessThanOrEqual(r.totalEmployment);
      expect(modelScore(r)).toBe(r.weightedNetRisk100Full);
      const jobs = r.sectors.reduce((n, g) => n + g.automationJobs, 0);
      expect(jobs / r.matchedEmployment).toBeCloseTo(r.archetypeMix["automation-risk"], 8);
    }
  });
  it("maps every employed-resident estimate and every OEWS metro, including Puerto Rico", () => {
    const paths = json("regional/us-counties-svg-paths").counties;
    const msas = json("regional/us-msas-svg-paths").cbsas;
    const mapped = new Set(msas.map((m: { id: string }) => m.id));
    expect(areas.every(m => mapped.has(m.cbsa))).toBe(true);
    expect(paths.map((c: { id: string }) => c.id)).toEqual(counties.counties.map((c: { fips: string }) => c.fips).sort());
    expect([...msas, ...paths].every(({d, bbox: [l,t,r,b]}) => d && l < r && t < b)).toBe(true);
    expect(readFileSync("src/data/regional/us-counties-svg-paths.json").equals(readFileSync("public/data/us-counties-svg-paths.json"))).toBe(true);
  });
  it("retains gaps as no data and places tied metros in one band per observed score", () => {
    const { cbsas } = json("regional/us-msas-svg-paths");
    const scale = createMapScale(cbsas.map(({ id }: { id: string }) => {
      const row = byId.get(id);
      return row ? modelScore(row) : null;
    }), "quantile");
    expect(byId.has("10100")).toBe(false);
    expect([scale.count, scale.missing]).toEqual([393, 542]);
    expect(scale.bins.map(b => b.count)).toEqual([35, 281, 74, 3]);
    expect(metricFor("metro", "chatgptUse")).toEqual("atRiskShare");
    expect(metricFor("county", "pctHigh")).toEqual("atRiskShare");
  });
  it("decomposes the Detroit–Pittsburgh gap and keeps the reverse comparison symmetric", () => {
    const a = metroPlace("19820"), b = metroPlace("38300");
    const result = comparePlaces(a, b);
    expect(result.rows[0].category).toBe("architecture-and-engineering");
    expect(result.rows[0].points).toBeCloseTo(3.3652, 4);
    expect(result.difference).toBeCloseTo(3.6808, 4);
    expect(result.rows.reduce((n, r) => n + r.points, 0)).toBeCloseTo(result.difference, 10);
    expect(comparePlaces(b, a).difference).toBeCloseTo(-result.difference, 10);
  });
});
