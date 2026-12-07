export type WorkerFlow = { period: string; employed: number | null; unemployed: number | null; notInLaborForce: number | null };
export const destinations = ["employed", "unemployed", "notInLaborForce"] as const;
export type Destination = typeof destinations[number];

export function flowShares(row: WorkerFlow) {
  const { employed, unemployed, notInLaborForce } = row;
  if (employed === null || unemployed === null || notInLaborForce === null) return null;
  if ([employed, unemployed, notInLaborForce].some((value) => !Number.isFinite(value) || value < 0)) return null;
  const total = employed + unemployed + notInLaborForce;
  if (total <= 0) return null;
  return { employed: employed / total * 100, unemployed: unemployed / total * 100, notInLaborForce: notInLaborForce / total * 100 };
}

export function flowSegments(rows: WorkerFlow[], destination: Destination) {
  const segments: Array<Array<{ index: number; value: number }>> = [];
  let run: Array<{ index: number; value: number }> = [];
  rows.forEach((row, index) => {
    const shares = flowShares(row);
    if (shares) run.push({ index, value: shares[destination] });
    else if (run.length) { segments.push(run); run = []; }
  });
  if (run.length) segments.push(run);
  return segments;
}
