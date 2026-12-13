import { describe, expect, it } from "vitest";
import { checkJobs, comparisons, editions, openCalls, unscored } from "./forecast-tracking";
import { FORECAST_PREDICTIONS } from "@/data/forecast";

describe("JobsData forecast record", () => {
  it("keeps each BLS base, forecast and actual together in whole jobs", () => {
    expect(comparisons).toHaveLength(17);
    expect(new Set(comparisons.map(([sector]) => sector)).size).toBe(17);
    expect(editions.map(e => e.target)).toEqual([2024, 2022]);
    expect(checkJobs(comparisons[0][1])).toMatchObject({ base: 139811500, forecast: 149132000, actual: 158569000, difference: 9437000 });
    expect(checkJobs(comparisons[0][1]).percentOff.toFixed(1)).toBe("6.0");
    expect(checkJobs(comparisons[0][2]).difference).toBe(3435000);
  });
  it("reproduces the BLS growth direction checks for all 16 sectors, excluding totals", () => {
    for (const [i, share] of [69, 75].entries()) {
      const sectors = comparisons.slice(1).map(([, ...counts]) => checkJobs(counts[i]));
      expect(Math.round(100 * sectors.filter(c => c.direction).length / sectors.length)).toBe(share);
    }
    const mining = checkJobs(comparisons[1][1]);
    expect(mining.difference).toBe(-338000);
    expect(mining.percentOff.toFixed(1)).toBe("57.7");
    expect(mining.direction).toBe(false);
  });
  it("links every forecast to dated evidence with a distinct scope", () => {
    for (const row of FORECAST_PREDICTIONS) {
      expect(row.evidence.label).toMatch(/20\d{2}/);
      expect(new URL(row.evidence.url).protocol).toBe("https:");
      expect(row.evidence.finding).not.toContain("0% measured displacement");
    }
    for (const call of openCalls) {
      const row = FORECAST_PREDICTIONS.find(p => p.id === call.id)!;
      expect(row.evidence.finding).toContain(call.baseline + "%");
      expect(row.evidence.url).toBe(call.link);
    }
  });
  it("locks every scenario value and range to its archived edition", () => {
    // A future revision must explicitly version the registry before changing this check.
    const tracked = [...unscored, ...openCalls];
    expect(tracked.map(x => x.id).sort()).toEqual(FORECAST_PREDICTIONS.map(x => x.id).sort());
    for (const row of tracked) {
      expect(FORECAST_PREDICTIONS.find(x => x.id === row.id)).toMatchObject({
        prediction: row.value, timeHorizon: "By " + row.target, unit: "%",
        confidenceLow: row.range[0], confidenceHigh: row.range[1],
      });
    }
    expect(openCalls.map(row => row.id)).toEqual(["firm-adoption", "worker-adoption"]);
  });
});
