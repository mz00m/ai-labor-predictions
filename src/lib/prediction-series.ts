import { BTOS_SLUG, comparableHistory } from "./btos-adoption";
import { CREATIVE_SLUG } from "./creative-evidence";
import type { Prediction } from "./types";

// A shared percent sign is not a shared denominator. Opt into a trend only
// for one instrument and one definition, including historical API requests.
export function chartSeries(prediction: Prediction) {
  const { slug } = prediction;
  if (prediction.trendComparable === false) return [];
  const sources = new Map(prediction.sources.map(s => [s.id, s]));
  const points = comparableHistory(prediction).filter(p => {
    if (p.isProxy || p.sourceIds.length !== 1 || !Number.isFinite(p.value)) return false;
    const id = p.sourceIds[0];
    if (sources.get(id)?.evidenceTier !== p.evidenceTier) return false;
    if (slug === CREATIVE_SLUG) return p.dataType === "projected" && id === "metaculus-designers-2030";
    if (p.dataType !== "observed" || p.value < 0 || p.value > 100) return false;
    switch (slug) {
      case BTOS_SLUG:
        return p.metricType === "survey" && /^census-btos-ai-(?:biweekly|cycle-|may-)/.test(id);
      case "genai-work-adoption":
        return /^fred-rps-genai-q[1-4]-\d{4}$/.test(id);
      case "earnings-call-ai-mentions":
        // Older entries divide by 500 constituents, not the number of calls.
        return p.date >= "2026-03-11" && /^factset-(?:earnings-.*-final-|sp500-ai-)/.test(id);
      default: return false;
    }
  }).sort((a, b) => a.date.localeCompare(b.date));
  return new Set(points.map(p => p.date)).size === points.length ? points : [];
}
