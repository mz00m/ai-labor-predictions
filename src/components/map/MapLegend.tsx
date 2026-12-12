import { MISSING_COLOR, type MapScale } from "./mapScale";

interface Props {
  scale: MapScale;
  label: string;
  unit: string;
  compact?: boolean;
}

const format = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 3 });

function description({ min, max, mode, tied }: MapScale, unit: string) {
  if (min == null || max == null) return "No values available for this layer.";
  if (min === max) return "All scored areas have the same value.";
  if (mode === "absolute") return "Colors use a fixed 0–100 scale.";
  const method = mode === "stretched" ? "Colors span the observed range."
    : tied ? "Ties cross rank cutoffs, so colors group areas by value."
    : "Colors rank places. Each place counts once, regardless of population. Small differences can change the color.";
  const gap = max - min;
  const points = unit === "%" ? "percentage point" : "point";
  return gap < 8
    ? `${method} The full range spans only ${format(gap)} ${points}${gap === 1 ? "" : "s"}.`
    : method;
}

export default function MapLegend({ scale, label, unit, compact }: Props) {
  const { bins, min, max, count, missing } = scale;
  if (!count && !missing) return null;
  const range = (low: number, high: number, openEnd = false) =>
    (low === high ? format(low) : `${format(low)}–${openEnd ? "<" : ""}${format(high)}`) + unit;

  const legend = (
    <section aria-label="Map legend" className="border-t border-card px-4 sm:px-5 py-3 text-xs tabular-nums">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <strong className="text-sm text-[var(--foreground)]">{label}</strong>
        {min != null && max != null && (
          <span className="text-[var(--muted)]">Observed range {range(min, max)}</span>
        )}
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 sm:flex sm:flex-wrap">
        {bins.map(({ color, count, min, max, openEnd }) => (
          <li key={color} className="sm:flex-1 whitespace-nowrap">
            <span aria-hidden="true" className="mb-1 block h-2 rounded-sm" style={{ backgroundColor: color }} />
            <span>{range(min, max, openEnd)}</span>
            <span className="block text-[var(--muted)]">{format(count)} {count === 1 ? "area" : "areas"}</span>
          </li>
        ))}
        {missing > 0 && (
          <li className="sm:flex-1 whitespace-nowrap">
            <span aria-hidden="true" className="mb-1 block h-2 rounded-sm" style={{ backgroundColor: MISSING_COLOR }} />
            No data
            <span className="block text-[var(--muted)]">{format(missing)} {missing === 1 ? "area" : "areas"}</span>
          </li>
        )}
      </ul>
      <p className="mt-2 leading-relaxed text-[var(--muted)]">
        {bins.length > 1 && "Darker blue means a higher value. "}{description(scale, unit)}
      </p>
    </section>
  );
  if (!compact) return legend;
  return (
    <details className="border-t border-card">
      <summary className="cursor-pointer px-4 py-3 sm:px-5 text-base font-semibold text-accent-text">
        <span className="inline-flex mr-2 align-middle overflow-hidden rounded-sm" aria-hidden="true">
          {bins.map(b => <span className="h-2.5 w-3" style={{ backgroundColor: b.color }} key={b.color} />)}
        </span>
        {unit === "%" ? "Darker blue means a higher share" : "Darker blue means a higher score"}
      </summary>
      {legend}
    </details>
  );
}
