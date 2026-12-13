import { chartSeries } from "@/lib/prediction-series";
import type { EvidenceTier, Prediction, Source } from "@/lib/types";

// A reference can have several findings. Keep those together and date the
// reference by publication, independently of the period covered by chart dots.
export function detailEvidence(prediction: Prediction, tiers: EvidenceTier[]) {
  const sources = prediction.sources.filter(s => tiers.includes(s.evidenceTier));
  const included = new Set(sources.map(s => s.id));
  const series = chartSeries(prediction);
  const history = prediction.history;
  const direct = prediction.aggregationMethod === "latest"
    ? series
    : history.filter(p => !p.isProxy && p.dataType && !(p.dataType === "observed" && p.metricType === "projection"));
  const visible = direct.filter(p => tiers.includes(p.evidenceTier) && p.sourceIds.every(id => included.has(id)));
  const panels = (["observed", "projected"] as const).map(kind => ({
    kind, points: visible.filter(p => (p.dataType ?? "observed") === kind),
  })).filter(panel => panel.points.length);

  // SourceList filters by the source's own tier. Using that same tier for
  // findings ensures that every internal link has a destination after filtering.
  const findings = new Map<string, Set<string>>();
  for (const item of prediction.overlays ?? []) {
    for (const id of item.sourceIds) {
      if (!included.has(id)) continue;
      const labels = findings.get(id) ?? new Set<string>();
      labels.add(item.label);
      findings.set(id, labels);
    }
  }
  // Never display a converted proxy percentage as an observed result.
  for (const point of history) {
    for (const id of point.sourceIds) {
      if (!included.has(id) || findings.has(id)) continue;
      if (!direct.includes(point)) findings.set(id, new Set());
    }
  }
  // Salesforce's observed and expected case shares are presented together.
  if (visible.some(p => p.sourceIds.includes("salesforce-state-of-service-7th-2025"))) {
    findings.delete("salesforce-state-of-service-7th-2025");
  }
  const related = sources
    .filter(source => findings.has(source.id))
    .sort((a, b) => b.datePublished.localeCompare(a.datePublished))
    .map(source => ({ source, labels: [...findings.get(source.id)!] }));
  return { direct, visible, panels, related, sources, isSeries: series.length > 0 };
}

export type ResearchEntry = ReturnType<typeof detailEvidence>["related"][number];
