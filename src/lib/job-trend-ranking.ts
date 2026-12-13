import type { GrowthRow } from "./job-trends";

export type Measure = "employeeChange" | "changeJobs" | "changePct" | "openings";

export function rankGrowth(rows: GrowthRow[], measure: Measure) {
  // A suppressed survey result stays out. A replacement opening is possible
  // even if the total number of jobs in an occupation is falling.
  return rows.flatMap(row => {
    const amount = row[measure];
    if (amount === null || amount <= 0) return [];
    return [{ ...row, amount }];
  }).sort((a, b) => b.amount - a.amount || a.title.localeCompare(b.title, "en-US"));
}

// Counts round to hundreds and percentages to tenths. In a small occupation
// BLS can publish a nonzero rate of change but a job change rounded to zero.
export function describeProjection({ changeJobs, changePct }: Pick<GrowthRow, "changeJobs" | "changePct">) {
  const direction = changeJobs || changePct;
  if (direction === 0) return "little change";
  const amount = Math.abs(changeJobs).toLocaleString("en-US");
  const pct = Math.abs(changePct).toFixed(1) + "%";
  return (changeJobs ? amount : pct) + (direction > 0 ? " more jobs" : " fewer jobs")
    + (changeJobs && changePct ? " (" + pct + ")" : "");
}
