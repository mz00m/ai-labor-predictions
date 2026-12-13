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
  it("distinguishes the survey month from the publication date and keeps different measures separate", () => {
    const charts = getAllPredictions();
    const usage = charts.find(p => p.slug === "genai-work-adoption")!;
    const gallup = "gallup-workplace-ai-q3-2026";
    expect(registry.sources[gallup].datePublished).toBe("2026-11-16");
    expect(usage.overlays?.find(p => p.sourceIds.includes(gallup))).toMatchObject({
      date: "2026-08-19", label: expect.stringMatching(/32%.*a few times a week.*16% daily/),
    });
    expect(usage.history.some(p => p.sourceIds.includes(gallup))).toBe(false);

    const id = "revelio-ai-tracker-september-2026";
    const skills = charts.find(p => p.slug === "workforce-ai-use")!;
    expect(skills.overlays?.find(p => p.sourceIds.includes(id))).toMatchObject({
      date: "2026-08-31", direction: "neutral", label: expect.stringMatching(/7\.2%.*August.*7\.1% in July/),
    });
    for (const source of charts.flatMap(p => p.sources).filter(s => s.id === id)) {
      expect(source.excerpt).toContain("7.1% in July");
    }
  });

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
