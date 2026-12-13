import type { Region } from "@/lib/composite-model";

/** Disclose the region-specific proxy next to the actual selection. */
export default function RegionalScenarioNote({ region }: { region: Region }) {
  return (
    <p className="mt-3 border-l-2 border-[var(--accent)] pl-3 text-sm leading-relaxed text-[var(--muted)]">
      <strong className="text-[var(--foreground)]">{region.name}</strong>{" "}
      {region.curated
        ? "uses an estimate of the local industry mix."
        : "uses the U.S. industry mix and the local job count."}
    </p>
  );
}
