import type { JobPathways } from "./job-pathways";

// State wages and U.S. wages occupy distinct columns. Never fill a missing
// local figure with the U.S. value or combine medians across occupations.
export function rankPathways(model: JobPathways, route: JobPathways["routes"][number], area: number, growthOnly = false) {
  const start = model.roles[route.soc];
  const baseline = start.wages[area] ?? null;
  return route.links.flatMap(link => {
    const dest = model.roles[link.to];
    if (growthOnly && (dest.changePct === null || dest.changePct <= 0)) return [];
    const wage = dest.wages[area] ?? null;
    if (area && !wage) return [];
    const payDiff = baseline && wage ? wage - baseline : null;
    const scoreDiff = dest.score - start.score;
    const improves = payDiff !== null && payDiff > 0 && scoreDiff < 0;
    return [{ ...link, dest, wage, payDiff, scoreDiff, improves }];
  }).sort((a, b) => Number(b.improves) - Number(a.improves) || a.rank - b.rank);
}
