import { describe, expect, it } from "vitest";
import registry from "@/data/confirmed-sources.json";
import { getAllPredictions } from "./data-loader";

// The NBER and MIT versions name the same authors and paper. July payrolls
// use the industry series on the sector chart and national jobs elsewhere.
// Pin both ends, so a future unrelated link cannot inherit this exception.
const alternateUrls: Record<string, [string, string]> = {
  "autor-thompson-expertise-2025": [
    "https://economics.mit.edu/sites/default/files/2025-06/Autor-Thompson-Expertise-22050620.pdf",
    "https://www.nber.org/papers/w33941",
  ],
  "bls-employment-situation-jul-2026": [
    "https://data.bls.gov/timeseries/CES0000000001",
    "https://data.bls.gov/timeseries/CES6000000001",
  ],
};

describe("chart citation integrity", () => {
  it("keeps dates, source links and evidence tiers consistent with the library", () => {
    const issues: string[] = [];
    for (const chart of getAllPredictions()) {
      for (const source of chart.sources) {
        const record = registry.sources[source.id as keyof typeof registry.sources];
        const ref = `${chart.slug} / ${source.id}`;
        if (!record?.verified) {
          issues.push(`${ref} missing or retired`);
          continue;
        }
        if (record.datePublished !== source.datePublished) issues.push(`${ref} publication date`);
        if (record.evidenceTier !== source.evidenceTier) issues.push(`${ref} source tier`);
        const variant = alternateUrls[source.id];
        if (source.url !== record.url && !(variant?.[0] === record.url && variant[1] === source.url)) {
          issues.push(`${ref} source URL`);
        }
      }
      for (const point of [...chart.history, ...(chart.overlays ?? [])]) {
        // A multi-source summary may carry its own combined tier.
        if (point.sourceIds.length !== 1) continue;
        const id = point.sourceIds[0];
        const source = chart.sources.find(s => s.id === id);
        if (point.evidenceTier !== source?.evidenceTier) issues.push(`${chart.slug} / ${id} / ${point.date} point tier`);
      }
    }
    expect(issues).toEqual([]);
  });

  it("keeps gross forecasts separate from observed U.S. job losses", () => {
    const chart = getAllPredictions().find(p => p.slug === "overall-us-displacement")!;
    for (const [id, date] of [
      ["forrester-6pct", "2026-01-13"],
      ["wef-future-jobs-2025", "2025-01-08"],
      ["goldman-briggs-15m-displacement-revision-2026", "2026-07-02"],
    ]) {
      const row = chart.history.find(point => point.sourceIds.includes(id));
      expect(row).toMatchObject({ date, dataType: "projected", isProxy: true });
      expect(row?.confidenceLow).toBeUndefined();
      expect(row?.confidenceHigh).toBeUndefined();
    }
  });
});
