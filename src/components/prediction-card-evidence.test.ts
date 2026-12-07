import { describe, expect, it } from "vitest";
import { BTOS_ANY_FUNCTION_FIRST, BTOS_SLUG } from "@/lib/btos-adoption";
import { getAllPredictions, getPredictionBySlug } from "@/lib/data-loader";
import type { EvidenceTier } from "@/lib/types";
import { predictionCardEvidence } from "./prediction-card-evidence";

const tiers: EvidenceTier[] = [1, 2, 3, 4];
const evidenceFor = (slug: string, selected: EvidenceTier[] = tiers) =>
  predictionCardEvidence(getPredictionBySlug(slug)!, selected);

describe("research chart card evidence", () => {
  it("only joins observed Census BTOS values after the questionnaire changed", () => {
    const result = evidenceFor(BTOS_SLUG);
    expect(result.comparable.length).toBeGreaterThan(1);
    expect(result.comparable.every((point) =>
      point.date >= BTOS_ANY_FUNCTION_FIRST &&
      point.dataType === "observed" &&
      point.metricType === "survey" &&
      !point.isProxy
    )).toBe(true);
    const latest = result.comparable.at(-1)!;
    expect(result.headline).toMatchObject({
      value: latest.value,
      source: { id: latest.sourceIds[0] },
    });
    expect(evidenceFor(BTOS_SLUG, [2, 3, 4]).comparable).toHaveLength(0);
  });

  it("does not draw a series for any source mix or count missing filters as zero data", () => {
    for (const prediction of getAllPredictions().filter((p) => p.slug !== BTOS_SLUG)) {
      expect(predictionCardEvidence(prediction, tiers).comparable).toHaveLength(0);
      expect(predictionCardEvidence(prediction, [])).toMatchObject({
        headline: undefined,
        records: [],
        sourceCount: 0,
      });
    }
  });

  it("suppresses a BTOS series with ambiguous release dates or disabled comparability", () => {
    const census = getPredictionBySlug(BTOS_SLUG)!;
    const point = evidenceFor(BTOS_SLUG).comparable[0];
    expect(predictionCardEvidence({
      ...census, history: [...census.history, { ...point, value: point.value + 1 }],
    }, tiers).comparable).toHaveLength(0);
    expect(predictionCardEvidence({ ...census, trendComparable: false }, tiers).headline).toBeUndefined();
  });

  it("uses scoped, tier-filtered estimates without averaging partially matching sources", () => {
    expect(evidenceFor("genai-work-adoption").headline).toMatchObject({
      value: 40.5,
      source: { id: "fred-rps-genai-q3-2026" },
    });
    expect(evidenceFor("tech-sector-displacement", [1]).headline).toBeUndefined();
    expect(evidenceFor("tech-sector-displacement", [2]).headline).toMatchObject({
      value: -29,
      source: { id: "raymond-dillon-ai-assisted-programming-2026" },
    });
    expect(evidenceFor("customer-service-automation", [1]).headline).toMatchObject({
      value: 15,
      source: { id: "brynjolfsson-li-raymond-qje-2025" },
    });
    expect(evidenceFor("white-collar-professional-displacement").headline).toBeUndefined();
    expect(evidenceFor("white-collar-professional-displacement").records.map((record) => record.label))
      .toEqual(["Measured and reported", "Projections", "Proxies and other estimates"]);
  });
});
