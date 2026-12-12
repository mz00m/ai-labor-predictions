import { prettyCategory } from "./types";
import { comparePlaces, type Place, type ViewMode } from "./regionalMetrics";

const signed = (n: number) => (Math.abs(n) < 0.005 ? "0.00" : (n < 0 ? "−" : "+") + Math.abs(n).toFixed(2));

export default function PlaceComparison({
  view, place, peer, choices, onChange,
}: {
  view: ViewMode;
  place: Place;
  peer?: Place;
  choices: { id: string; name: string }[];
  onChange: (id: string) => void;
}) {
  const comparison = peer ? comparePlaces(place, peer) : null;
  const extent = Math.max(0.01, ...(comparison?.rows.map(row => Math.abs(row.points)) ?? []));
  const kind = view === "country" ? "state" : view;
  const county = view === "county";

  return (
    <section aria-label="Compare places" className="border-t border-card p-4 sm:p-5 text-sm">
      <label className="block font-semibold">
        Compare {place.name} with another {kind}
        <select
          className="mt-2 block w-full min-w-0 rounded-md border border-strong bg-white px-2 py-2 text-base sm:text-sm font-normal"
          value={peer?.id ?? ""}
          onChange={event => onChange(event.target.value)}
        >
          <option value="">Choose a {kind}…</option>
          {choices.map(row => row.id !== place.id && <option key={row.id} value={row.id}>{row.name}</option>)}
        </select>
      </label>
      <div aria-live="polite">
        {peer && comparison && (
          <div className="mt-5">
            <h3 className="font-bold text-lg">Why do the task automation estimates differ?</h3>
            <div className="grid grid-cols-2 gap-3 mt-3 mb-5">
              {[place, peer].map((row, i) => (
                <div key={row.id} className="min-w-0 border-t border-strong pt-2">
                  <div className="text-xs font-semibold break-words">{row.name}</div>
                  <div className="text-xl tabular-nums font-semibold">{(i === 0 ? comparison.first : comparison.second).toFixed(2)}%</div>
                  <div className="text-xs text-[var(--muted)] leading-relaxed">
                    Five-factor score {row.score}/100 · {county ? `${row.total.toLocaleString("en-US")} ±${row.employmentMoe?.toLocaleString("en-US")} employed residents`
                      : (100 * row.base / row.total).toFixed(1) + "% direct coverage"}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs leading-relaxed mb-3">
              <strong>{signed(comparison.difference)} percentage points</strong> for {place.name} relative to {peer.name}.
              {" "}Each bar shows how much one occupation group adds to or subtracts from the gap.
            </p>
            <ul className="space-y-2 text-xs">
              {comparison.rows.map(({ category, points }) => (
                <li key={category} className="grid grid-cols-[40%_1fr_3.6rem] sm:grid-cols-[35%_1fr_4rem] items-center gap-2">
                  <span>{category === "other" ? "All other groups" : prettyCategory(category)}</span>
                  <div className="relative h-4" aria-hidden="true">
                    <div className="absolute h-full border-l border-strong left-1/2" />
                    <div className="absolute top-1 h-2" style={{
                      [points < 0 ? "right" : "left"]: "50%",
                      width: (50 * Math.abs(points) / extent) + "%",
                      background: points < 0 ? "#ae592d" : "#21699b",
                    }} />
                  </div>
                  <span className="font-mono text-right">{signed(points)}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[var(--muted)] leading-relaxed mt-4">
              {county ? "The ± figure gives the Census 90% margin of error for each count of employed residents. Modeled shares and scores have additional uncertainty."
                : "Shares use directly matched jobs in each place. Differences in coverage can affect the comparison."}
              {" "}Values round independently. The model measures occupational composition, so it cannot show local job losses.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
