import { chartSeries } from "@/lib/prediction-series";
import { computeAggregate } from "@/lib/prediction-stats";
import type { Prediction } from "@/lib/types";

// Keep the original v1 fields for existing clients, but provide a separate
// summary only when consecutive points answer the same question.
export function predictionExport(prediction: Prediction) {
  const series = chartSeries(prediction);
  const latest = series.at(-1);
  const aggregate = computeAggregate(latest ? { ...prediction, history: series } : prediction, [1, 2, 3, 4]);
  const last = latest ?? [...prediction.history].sort((a,b) => a.date.localeCompare(b.date)).at(-1);
  return {
    series,
    aggregate,
    archiveAggregate: !latest,
    seriesSummary: latest ? {
      dataType: latest.dataType,
      unit: prediction.unit,
      firstDate: series[0].date,
      count: series.length,
      latestDate: latest.date,
      latestValue: latest.value,
      sourceIds: latest.sourceIds,
    } : null,
    latestDataPoint: last ? {
      date: last.date,
      value: last.value,
      dataType: last.dataType,
      evidenceTier: last.evidenceTier,
      isProxy: last.isProxy ?? false,
      inChartSeries: Boolean(latest),
      finding: last.finding ?? null,
      sourceIds: last.sourceIds,
      referenceStart: last.referenceStart,
      publishedOn: last.publishedOn,
      surveyCycle: last.surveyCycle,
      standardErrorPP: last.standardErrorPP,
    } : null,
  };
}
