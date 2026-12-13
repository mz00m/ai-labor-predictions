export const CREATIVE_SLUG = "creative-industry-displacement";

export type DesignerForecast = {
  date: string;
  value: number;
  lowerQuartile: number;
  upperQuartile: number;
  forecasterCount: number;
};

type Industry = { id: string; data: { month: string; value: number }[] };
export const designSeries = "CEU6054140001";
export const advertisingSeries = "CEU6054180001";

// Match the same calendar month in each year. CES series are unadjusted,
// reported in thousands and subject to revisions. Never fill a missing month.
export function creativePayrolls(series: Industry[]) {
  function jobs(id: string) {
    const source = series.find(s => s.id === id);
    if (!source) throw new Error("Missing payroll series " + id);
    return new Map(source.data.map(d => [d.month, Math.round(d.value * 1000)]));
  }
  const design = jobs(designSeries);
  const advertising = jobs(advertisingSeries);
  return Array.from(design.keys()).sort().flatMap(month => {
    const previous = (Number(month.slice(0,4)) - 1) + month.slice(4);
    const a = advertising.get(month);
    const d = design.get(month);
    const oldA = advertising.get(previous);
    const oldD = design.get(previous);
    if (!d || !a || !oldA || !oldD) return [];
    return [{
      month, previous, design: d, advertising: a, oldDesign: oldD, oldAdvertising: oldA,
      designPct: (d - oldD) * 100 / oldD, adPct: (a - oldA) * 100 / oldA,
    }];
  });
}

export type PayrollMonth = ReturnType<typeof creativePayrolls>[number];
export const pct = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toFixed(1) + "%";
export const monthLabel = (value: string, style: "long" | "short" = "long") =>
  new Date(value.slice(0,7) + "-01T00:00:00Z").toLocaleDateString("en-US", { month: style, year: "numeric", timeZone: "UTC" });

export const lostWork = [
  { group:"Illustrators", share:32.4, study:"Association of Illustrators, 2025", id:"aoi-illustrators-survey-2025" },
  { group:"Translators", share:36, study:"Society of Authors, 2024", id:"soa-uk-illustrators-2024" },
  { group:"Illustrators", share:26, study:"Society of Authors, 2024", id:"soa-uk-illustrators-2024" },
  { group:"Authors", share:6, study:"Authors Guild, 2023", id:"authors-guild-writers-survey-2023" },
];
