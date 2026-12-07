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
