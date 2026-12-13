import flows from "@/data/risk/local-job-flows.json";
import births from "@/data/risk/local-new-firms.json";
import type { FlowMetric } from "./regionalMetrics";

export const { period, previousPeriod, sourceUrl } = flows;
export const firmYear = births.year;
export const firmSource = "https://www.census.gov/data/datasets/time-series/econ/bds/bds-datasets.html";
type Flow = (typeof flows.counties)[keyof typeof flows.counties];
const counties: Record<string, Flow> = flows.counties;
const states: Record<string, Flow> = flows.states;
const firmCounts: Record<string, (number | null)[]> = births.places;

export function flowFor(fips: string): Flow | undefined {
  if (/^\d{5}$/.test(fips)) return counties[fips];
  if (/^\d{2}$/.test(fips)) return states[fips];
}

export function firmsFor(fips: string) {
  if (!/^(?:\d{5}|\d{2})$/.test(fips)) return;
  const [firms, total, jobs, priorFirms, priorTotal] = firmCounts[fips] ?? [];
  if (firms == null || !total || jobs == null) return;
  return { firms, total, jobs, priorFirms, priorTotal };
}

export const flowIntro: Record<FlowMetric, string> = {
  jobGain: "Jobs added at new or growing workplaces per 100 private jobs.",
  jobLoss: "Jobs lost at shrinking or closing workplaces per 100 private jobs.",
  hiring: "Hires include replacements and people returning to the same employer.",
  newFirms: "Share of employers that started paying workers in the past year.",
};

export function flowPeriod(metric: FlowMetric, prior = false) {
  return metric === "newFirms" ? "Mar " + (firmYear - Number(prior)) : prior ? previousPeriod : period;
}

// Use the displayed precision for shading, ties, tooltips and share previews.
export function flowRate(fips: string, metric: FlowMetric, prior = false): number | null {
  if (metric === "newFirms") {
    const row = firmsFor(fips);
    if (!row) return null;
    const total = prior ? row.priorTotal : row.total;
    const firms = prior ? row.priorFirms : row.firms;
    return firms == null || !total ? null : Number((100 * firms / total).toFixed(2));
  }
  const row = flowFor(fips);
  if (!row) return null;
  if (metric === "hiring") {
    const hires = prior ? row.priorHires : row.hires;
    const base = prior ? row.priorAverageEmployment : row.averageEmployment;
    return hires == null ? null : Number((100 * hires / base).toFixed(2));
  }
  const rate = metric === "jobGain" ? (prior ? row.priorGainRate : row.gainRate)
    : prior ? row.priorLossRate : row.lossRate;
  return Number(rate.toFixed(2));
}

export function formatRate(rate: number | null, metric: FlowMetric) {
  return rate == null ? "No data" : rate.toFixed(2) + (metric === "hiring" ? "" : "%");
}

export function lossRate(fips: string) {
  return flowRate(fips, "jobLoss");
}
