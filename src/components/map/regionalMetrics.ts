export type ViewMode = "country" | "metro" | "county";
export const flowLabels = {
  jobGain: "Private job gain rate",
  hiring: "Hires per 100 private jobs",
  newFirms: "New firms as a share of employers",
  jobLoss: "Private job loss rate",
};
export type FlowMetric = keyof typeof flowLabels;
export type Metric = "netRisk" | "pctHigh" | "atRiskShare" | "chatgptUse" | FlowMetric;

export function isFlow(key: string | null): key is FlowMetric {
  return key !== null && Object.prototype.hasOwnProperty.call(flowLabels, key);
}

export function viewFor(raw: string | null | undefined, id?: string | null): ViewMode {
  if (raw === "country" || raw === "metro" || raw === "county") return raw;
  // Older county links supplied only a five-digit FIPS code.
  return raw == null && /^\d{5}$/.test(id ?? "") ? "county" : "country";
}

export function metricFor(view: ViewMode, key: string | null): Metric {
  if (isFlow(key) && view !== "metro") return key;
  if (key === "netRisk") return key;
  if (view === "country" && (key === "chatgptUse" || key === "pctHigh")) return key;
  return "atRiskShare";
}

export function modelScore(row: { weightedNetRisk100Full?: number; weightedNetRisk100: number }) {
  return row.weightedNetRisk100Full ?? row.weightedNetRisk100;
}

export const legendLabels = {
  ...flowLabels,
  atRiskShare: "Rated jobs at higher risk of automation",
  netRisk: "Five-factor score · out of 100",
  pctHigh: "Higher-risk tasks · weighted by importance",
  chatgptUse: "ChatGPT messages per person · 100 ranks first",
};

export interface Place {
  id: string;
  name: string;
  total: number;
  employmentMoe?: number;
  base: number;
  score: number;
  groups: { category: string; automationJobs: number }[];
}

/** Additive decomposition of the difference in modeled automation shares.
 * Keep full precision through grouping, especially where ACS estimates split
 * a broad occupation across several national categories. */
export function comparePlaces(a: Place, b: Place) {
  const byGroup = new Map<string, number>();
  function include(place: Place, direction: 1 | -1) {
    let total = 0;
    for (const { category, automationJobs } of place.groups) {
      const contribution = 100 * automationJobs / place.base;
      total += contribution;
      byGroup.set(category, (byGroup.get(category) ?? 0) + direction * contribution);
    }
    return total;
  }
  const first = include(a, 1);
  const second = include(b, -1);
  const sorted = Array.from(byGroup, ([category, points]) => ({ category, points }))
    .sort((x, y) => Math.abs(y.points) - Math.abs(x.points));
  const rows = sorted.slice(0, 5);
  if (sorted.length > 5) {
    rows.push({ category: "other", points: sorted.slice(5).reduce((sum, g) => sum + g.points, 0) });
  }
  return { first, second, difference: first - second, rows };
}
