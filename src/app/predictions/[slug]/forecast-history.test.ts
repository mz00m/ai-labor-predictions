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
    expect(employment.map(p => p.value)).toEqual([-1.9,-1.3,-1.2,-2,-2,-1.8,-1.8,-1.7,-1.3]);
    expect(employment.at(-4)).toMatchObject({
      date: "2026-12-23",
      value: -1.8,
      note: expect.stringContaining("2035 was 4.6% fewer jobs"),
    });
    expect(employment.at(-3)).toMatchObject({
      date: "2026-12-24",
      value: -1.8,
      note: expect.stringContaining("2035 was 4.9% fewer jobs"),
    });
    expect(employment.at(-2)).toMatchObject({
      date: "2026-12-25",
      value: -1.7,
      note: expect.stringContaining("−8.2% to +2.0%"),
    });
    expect(employment.at(-1)).toMatchObject({
      date: "2026-12-26",
      value: -1.3,
      note: expect.stringContaining("−7.9% to +2.9% for 2030 and from −16.0% to +4.3% for 2035"),
    });
    const specialists = forecastHistories["financial-services-displacement"].points;
    expect(specialists.map(p => p.value)).toEqual([-8.1,-3.7,-5.8]);
    expect(specialists.at(-1)).toMatchObject({
      date: "2026-12-24",
      url: expect.stringContaining("/42612/"),
      note: expect.stringContaining("−18.7% to +2.4%"),
    });
    for (const { points } of Object.values(forecastHistories)) {
      expect(points.map(p => p.date)).toEqual(points.map(p => p.date).sort());
      expect(new Set(points.map(p => p.date)).size).toBe(points.length);
    }
  });
});
