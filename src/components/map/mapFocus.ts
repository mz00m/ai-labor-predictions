import type { GeoFeature } from "./MapCanvas";
import type { Metric } from "./regionalMetrics";

export const MAP_WIDTH = 975;
export const MAP_HEIGHT = 610;

type Metro = GeoFeature & { counties: string[] };

export function zoomTo(bbox: GeoFeature["bbox"], maxZoom: number) {
  const [left, top, right, bottom] = bbox;
  const scale = Math.min(
    (MAP_WIDTH - 80) / Math.max(1, right - left),
    (MAP_HEIGHT - 72) / Math.max(1, bottom - top),
    maxZoom,
  );
  const x = (MAP_WIDTH - (left + right) * scale) / 2;
  const y = (MAP_HEIGHT - (top + bottom) * scale) / 2;
  return {
    transform: `translate(${x}px, ${y}px) scale(${scale})`,
    project: ([cx, cy]: GeoFeature["centroid"]) => [cx * scale + x, cy * scale + y],
  };
}

export function countyValue(
  row: { archetypeMix?: { "automation-risk": number }; weightedNetRisk100: number } | undefined,
  metric: Metric,
) {
  if (metric === "atRiskShare" && row?.archetypeMix) {
    return Math.round(row.archetypeMix["automation-risk"] * 1000) / 10;
  }
  return metric === "netRisk" ? row?.weightedNetRisk100 ?? null : null;
}

// A metro can have members in several states. Its primary state alone misses
// places such as the New Jersey portion of the Philadelphia metro.
export function metrosInState<T extends { cbsa: string; totalEmployment: number }>(
  state: string, areas: T[], paths: Map<string, Metro>,
) {
  return areas.filter(m => paths.get(m.cbsa)?.counties.some(fips => fips.startsWith(state)))
    .sort((a, b) => b.totalEmployment - a.totalEmployment);
}

// Anchor a metro label to its largest local member, never a centroid across
// the state line. Reserve space for higher-employment labels first.
export function metroLabels(
  metros: Metro[], counties: GeoFeature[], jobs: (id: string) => number,
  camera: ReturnType<typeof zoomTo>, width: number,
) {
  const byFips = new Map(counties.map(c => [c.id, c]));
  const ratio = width / MAP_WIDTH;
  const labels: { id: string; name: string; short: string; x: number; y: number; half: number }[] = [];
  for (const metro of metros) {
    const anchor = metro.counties.filter(fips => byFips.has(fips))
      .sort((a, b) => jobs(b) - jobs(a))[0];
    if (!anchor) continue;
    const short = metro.name.split(",")[0].split("-")[0];
    const [cx, cy] = camera.project(byFips.get(anchor)!.centroid);
    const half = Math.min(82, 17 + short.length * 3.8);
    const x = Math.max(half + 3, Math.min(width - half - 3, cx * ratio));
    const y = Math.max(18, Math.min(MAP_HEIGHT * ratio - 18, cy * ratio));
    if (labels.some(l => Math.abs(l.x - x) < l.half + half + 8 && Math.abs(l.y - y) < 36)) continue;
    labels.push({ id: metro.id, name: metro.name, short, x, y, half });
    if (labels.length >= (width < 520 ? 3 : 6)) break;
  }
  return labels;
}
