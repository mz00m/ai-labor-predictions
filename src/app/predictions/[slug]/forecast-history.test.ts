import { describe, expect, it } from "vitest";
import { getAllPredictions } from "@/lib/data-loader";
import { predictionCardEvidence } from "@/components/prediction-card-evidence";
import { forecastHistories } from "./forecast-history";

describe("headline and forecast history", () => {
  it("only shows a numeric headline when its source is selected", () => {
    const cards = getAllPredictions().flatMap(prediction => {
      const { headline } = predictionCardEvidence(prediction, [1,2,3,4]);
      if (!headline) return [];
      expect(predictionCardEvidence(prediction, []).headline).toBeUndefined();
      expect(predictionCardEvidence(prediction, [headline.source.evidenceTier]).headline?.source.id).toBe(headline.source.id);
      return [prediction.slug];
    });
    expect(cards.sort()).toEqual([
      "ai-adoption-rate", "customer-service-automation", "earnings-call-ai-mentions",
      "genai-work-adoption", "tech-sector-displacement", "workforce-ai-exposure", "workforce-ai-use",
    ]);
  });

  it("preserves signed forecast vintages; dates describe the forecast, not the employment period", () => {
    const employment = forecastHistories["overall-us-displacement"].points;
    expect(employment.map(p => p.value)).toEqual([-1.9,-1.3,-1.2,-2,-2,-1.8]);
    expect(employment.at(-1)).toMatchObject({
      date: "2026-12-23",
      value: -1.8,
      note: expect.stringContaining("2035 was 4.6% fewer jobs"),
    });
    expect(forecastHistories["financial-services-displacement"].points.map(p => p.value)).toEqual([-8.1,-3.7]);
    for (const { points } of Object.values(forecastHistories)) {
      expect(points.map(p => p.date)).toEqual(points.map(p => p.date).sort());
      expect(new Set(points.map(p => p.date)).size).toBe(points.length);
    }
  });
});
