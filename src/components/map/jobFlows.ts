import flows from "@/data/risk/local-job-flows.json";

export const { period, previousPeriod, sourceUrl } = flows;
type Flow = (typeof flows.counties)[keyof typeof flows.counties];
const counties: Record<string, Flow> = flows.counties;
const states: Record<string, Flow> = flows.states;

export function flowFor(fips: string): Flow | undefined {
  if (/^\d{5}$/.test(fips)) return counties[fips];
  if (/^\d{2}$/.test(fips)) return states[fips];
}

// Use the displayed precision for shading, ties, tooltips and previews.
export function lossRate(fips: string) {
  const row = flowFor(fips);
  return row ? Number(row.lossRate.toFixed(2)) : null;
}
