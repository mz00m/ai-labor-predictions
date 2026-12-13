import { describe, expect, it } from "vitest";
import { quarters, rampStudy, nyFedStudy, gustoStudy } from "./job-flows-us";
import registry from "@/data/confirmed-sources.json";

describe("U.S. employment growth", () => {
  it("reconciles the reported BLS totals with gross gains, losses and net job change", () => {
    expect(quarters.map(q => [q.gains, q.losses])).toEqual([
      [7577, 7315], [7598, 7893], [7518, 7633], [7859, 7250], [7381, 7293],
    ]);
    quarters.forEach(q => expect(q.gains - q.losses).toBe(q.net));
  });
  it("links each study to the research catalog", () => {
    expect(rampStudy.firms).toBe(15926 + 3969 + rampStudy.high);
    expect(rampStudy.url.split("#")[0]).toBe(registry.sources["ramp-revelio-ai-jobs-impact-2026"].url);
    expect(nyFedStudy.url).toBe(registry.sources["nyfed-transform-work-not-cut-jobs-2026"].url);
    expect(gustoStudy.url).toBe(registry.sources["gusto-ai-advantage-new-business-2026"].url);
  });
});
