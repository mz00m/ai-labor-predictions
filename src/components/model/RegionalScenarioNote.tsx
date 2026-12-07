import type { Region } from "@/lib/composite-model";

/** Disclose the region-specific proxy next to the actual selection. */
export default function RegionalScenarioNote({ region }: { region: Region }) {
  return (
    <p className="mt-3 border-l-2 border-[var(--accent)] pl-3 text-sm leading-relaxed text-[var(--muted)]">
      <strong className="text-[var(--foreground)]">Inputs for {region.name}:</strong>{" "}
      {region.curated
        ? "Approximate, locally curated sector shares, not current local employment totals by sector."
        : "Local total employment is combined with national sector shares. The model does not know this region’s actual industry mix."}
      {" "}Results are conditional scenarios, not forecasts or causal estimates of a program’s effect.
    </p>
  );
}
