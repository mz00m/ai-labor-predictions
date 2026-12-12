import snapshot from "@/data/industry-ai.json";

export type Row = (typeof snapshot.series)["Information"][number];
export type Metric = "adoption" | "hires" | "layoffs";
export const series: Record<string, Row[]> = snapshot.series;
export const benchmark = "Total private";
export const quarters = series[benchmark].map(r => r.quarter);
export const source = snapshot.sources;

// Preserve the BTOS side of Yale’s crosswalk instead of attributing AI use to a broader JOLTS category.
const btos: Record<string, string> = {
  [benchmark]: "All employers",
  "Mining and logging": "Mining, quarrying, and oil and gas extraction",
  "Professional and business services": "Professional, scientific, and technical services",
  "Transportation, warehousing, and utilities": "Transportation and warehousing",
  "Private educational services": "Educational services",
  "Other services": "Other services except public administration",
};
export const adoptionLabel = (name: string) => btos[name] ?? name;

export function coverage(quarter: string) {
  if (quarter === "2025 Q3") return "Through Sep 21";
  if (quarter === "2025 Q4") return "Nov 3–Dec 31 only";
  return "";
}

// Use the same calendar for all series. Never interpolate missing pairs or span the BTOS redesign.
export function segments(rows: Row[], metric: Metric) {
  const runs: { index: number; value: number }[][] = [];
  for (const row of rows) {
    const index = quarters.indexOf(row.quarter);
    const prev = runs.at(-1)?.at(-1);
    if (!prev || index !== prev.index + 1 || (metric === "adoption" && row.quarter === "2025 Q4")) {
      runs.push([]);
    }
    runs[runs.length - 1].push({ index, value: row[metric] });
  }
  return runs;
}
