import type { Prediction } from "./types";
import { chartSeries } from "./prediction-series";

// Search results should describe the same evidence as the visible page.
// A source collection has no pooled value, observation date or population.
export function buildPredictionStructuredData(prediction: Prediction, lastUpdated: string) {
  const series = chartSeries(prediction);
  const latest = series.at(-1);
  const url = "https://jobsdata.ai/predictions/" + prediction.slug;
  const dataset = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: prediction.title,
    description: prediction.description,
    url,
    identifier: prediction.slug,
    isAccessibleForFree: true,
    creator: { "@type": "Organization", name: "JobsData", url: "https://jobsdata.ai" },
    distribution: [{
      "@type": "DataDownload",
      encodingFormat: "application/json",
      contentUrl: "https://jobsdata.ai/api/v1/predictions/" + prediction.slug,
    }],
    dateModified: lastUpdated,
    ...(latest && {
      temporalCoverage: series[0].date + "/" + latest.date,
      variableMeasured: prediction.unit,
    }),
    measurementTechnique: latest
      ? "Published readings from the same series"
      : "Separate findings from studies with different measures or populations",
  };
  if (!latest || latest.dataType !== "observed") return [dataset];
  const source = prediction.sources.find(s => s.id === latest.sourceIds[0])!;
  return [dataset, {
    "@context": "https://schema.org",
    "@type": "Observation",
    name: prediction.title,
    observationDate: latest.date,
    measuredValue: { "@type": "QuantitativeValue", value: latest.value, unitText: prediction.unit },
    measurementMethod: source.title,
    citation: source.url,
  }];
}
