export type ScaleMode = "quantile" | "absolute" | "stretched";

export const MISSING_COLOR = "#D6D6D3";
// Light to dark conveys order without implying that higher use is good or bad.
const FIVE = ["#D0E8F7", "#95C9E7", "#589ECD", "#316FA6", "#153F73"];
const FOUR = [FIVE[0], FIVE[1], FIVE[3], FIVE[4]];

const valid = (v: number | null): v is number => v != null && Number.isFinite(v);

export function createMapScale(values: (number | null)[], mode: ScaleMode) {
  const sorted = values.filter(valid).sort((a, b) => a - b);
  const count = sorted.length;
  const min = sorted[0] ?? null;
  const max = sorted[count - 1] ?? null;
  const missing = values.length - count;
  const cuts: number[] = [];
  let colors = FIVE;
  let tied = false;

  if (!count) {
    colors = [];
  } else if (mode === "absolute") {
    cuts.push(35, 50, 65);
    colors = FOUR;
  } else if (min === max) {
    colors = [FIVE[2]];
  } else if (mode === "stretched") {
    cuts.push(...[0.35, 0.5, 0.65].map(p => min + p * (max - min)));
    colors = FOUR;
  } else {
    const ranks = [1, 2, 3, 4].map(i => sorted[Math.floor(i * count / 5)]);
    tied = new Set([min, ...ranks]).size < 5;
    if (!tied) {
      cuts.push(...ranks);
    } else {
      // E.g. 39 of 51 state scores are 52. Splitting that tie would assign
      // different shades to identical scores. Use the actual levels when few,
      // otherwise fall back to five equal-width intervals.
      const levels = Array.from(new Set(sorted));
      if (levels.length <= 5) {
        cuts.push(...levels.slice(1));
        colors = levels.map((_, i) => FIVE[Math.round(i * 4 / (levels.length - 1))]);
      } else {
        cuts.push(...[1, 2, 3, 4].map(i => min + i * (max - min) / 5));
      }
    }
  }

  function index(value: number) {
    const i = cuts.findIndex(cut => value < cut);
    return i < 0 ? cuts.length : i;
  }

  // Use the very same classifier for map fills, observed endpoints and counts.
  const bins = colors.map((color, i) => ({
    color, count: 0,
    min: mode === "absolute" ? (cuts[i - 1] ?? 0) : Infinity,
    max: mode === "absolute" ? (cuts[i] ?? 100) : -Infinity,
    openEnd: mode === "absolute" && i < cuts.length,
  }));
  for (const v of sorted) {
    const bin = bins[index(v)];
    bin.count++;
    if (mode !== "absolute") {
      bin.min = Math.min(bin.min, v);
      bin.max = v;
    }
  }

  return {
    mode, min, max, count, missing, tied,
    bins: bins.filter(bin => bin.count || mode === "absolute"),
    color: (value: number | null) =>
      valid(value) && count ? colors[index(value)] : MISSING_COLOR,
  };
}

export type MapScale = ReturnType<typeof createMapScale>;
