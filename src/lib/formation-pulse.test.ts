import { describe, expect, it } from "vitest";
import { applicationHomepageFact, applicationPulse, percentChange, workplacePulse } from "./formation-pulse";

describe("U.S. business formation comparison", () => {
  it("compares matched filing windows and retains the full-year record benchmark", () => {
    const [[, prior], [, latest]] = applicationPulse.totals;
    expect(percentChange(prior, latest)).toBeCloseTo(9.54, 2);
    expect(latest).toBeGreaterThan(applicationPulse.priorFullYearHigh);
    expect(applicationHomepageFact).toEqual({ value: "5.76M", period: "Jan–Nov 2026 · record high" });
    expect(percentChange(...applicationPulse.projectedFirstPayrolls)).toBeCloseTo(13.17, 2);
  });

  it("does not mistake the March payroll snapshot for a new record", () => {
    const [, [, peak], [, prior], [, latest]] = workplacePulse.benchmarks;
    expect(percentChange(prior, latest)).toBeCloseTo(-0.73, 2);
    expect(percentChange(peak, latest)).toBeCloseTo(-9.0, 2);
    expect(workplacePulse.latestJobs).toBe(3463067);
  });
});
