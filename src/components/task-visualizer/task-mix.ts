import { DEPLOYMENT_OVERHEAD, type JobTask } from "@/data/job-tasks";

// Preserve a unit total, including when a single task temporarily has 100%.
export function rebalanceTaskMix(shares: Record<string, number>, taskId: string, value: number): Record<string, number> {
  if (!(taskId in shares) || !Number.isFinite(value)) return shares;
  const others = Object.entries(shares).filter(([id]) => id !== taskId);
  const selected = others.length ? Math.max(0, Math.min(1, value)) : 1;
  const otherTotal = others.reduce((sum, [, share]) => sum + share, 0);
  return Object.fromEntries<number>([
    [taskId, selected],
    ...others.map(([id, share]): [string, number] => [id, (1 - selected) * (otherTotal ? share / otherTotal : 1 / others.length)]),
  ]);
}

// A slider changes hours, not the cost of one hour of a particular task.
// The headline uses the same starting costs as the timeline, never the
// separate illustrative token budget.
export function summarizeTaskMix(tasks: JobTask[], shares: Record<string, number>) {
  const groups = new Map<string, number>();
  let raw = 0;
  for (const task of tasks) {
    const share = shares[task.id] ?? task.timeShare;
    raw += task.currentComputeCostPerHr * share;
    groups.set(task.category, (groups.get(task.category) ?? 0) + share);
  }
  return {
    raw,
    withOverhead: raw * DEPLOYMENT_OVERHEAD,
    groupCount: groups.size,
    substantialGroups: [...groups.values()].filter(s => s >= 0.1 - Number.EPSILON).length,
  };
}
