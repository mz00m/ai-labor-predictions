import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import SourceMaterials from "./SourceMaterials";
import type { Source, EvidenceTier, DirectionalOverlay } from "@/lib/types";
import { getTierConfig } from "@/lib/evidence-tiers";
import { format, parseISO } from "date-fns";
import SourceWeightDot from "@/components/delights/SourceWeightViz";

interface SourceListProps {
  sources: Source[];
  selectedTiers: EvidenceTier[];
  highlightedSourceIds?: string[];
  overlays?: DirectionalOverlay[];
}

export default function SourceList({
  sources,
  selectedTiers,
  highlightedSourceIds = [],
  overlays = [],
}: SourceListProps) {
  // One publication can contribute several findings, even in the same chart.
  const findings = new Map<string, Set<string>>();
  for (const overlay of overlays) {
    for (const id of overlay.sourceIds) {
      if (!findings.has(id)) findings.set(id, new Set());
      findings.get(id)!.add(overlay.label);
    }
  }

  const filtered = sources
    .filter(s => selectedTiers.includes(s.evidenceTier))
    .sort((a, b) => b.datePublished.localeCompare(a.datePublished));

  if (!filtered.length) {
    return <p className="text-md text-[var(--muted)]">No sources match the selected evidence tiers.</p>;
  }

  return (
    <div>
      <h3 className="mb-3 text-lg font-bold text-[var(--heading)]">Sources ({filtered.length})</h3>
      {filtered.map(source => {
        const config = getTierConfig(source.evidenceTier);
        const highlighted = highlightedSourceIds.includes(source.id);
        const [first, ...other] = Array.from(findings.get(source.id) ?? []).reverse();
        const date = source.datePublished;
        return (
          <div
            key={source.id}
            id={`source-${source.id}`}
            className={`source-item scroll-mt-28 border-b border-divider py-4 [overflow-wrap:anywhere] target:bg-[var(--accent-light)] ${highlighted ? "bg-[var(--accent-light)] ring-2 ring-inset ring-[var(--accent)]" : ""}`}
          >
            {source.url ? (
              <a href={source.url} target="_blank" rel="noopener noreferrer"
                className="source-title text-lg font-semibold leading-snug text-[var(--heading)] hover:underline underline-offset-4">
                {source.title}{"\u00a0"}<ArrowUpRightIcon size={16} weight="bold" className="inline align-baseline" aria-hidden="true" />
              </a>
            ) : (
              <>
                <p className="text-lg font-semibold leading-snug text-[var(--heading)]">{source.title}</p>
                <p className="mt-1 text-md italic">{source.accessNote ?? "No public link is available."}</p>
              </>
            )}
            <div className="source-meta mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-[var(--muted)]">
              <span>{source.publisher}</span>
              <time dateTime={date}>
                {format(parseISO(date), date.length === 4 ? "yyyy" : date.length === 7 ? "MMM yyyy" : "MMM d, yyyy")}
              </time>
              <span className="inline-flex items-center gap-1">
                {config.shortLabel}
                <SourceWeightDot tier={source.evidenceTier} />
              </span>
              <a href={`/research#source-${source.id}`} className="text-accent-text underline underline-offset-4">
                Library entry and citation<span className="sr-only"> for {source.title}</span>
              </a>
            </div>
            <SourceMaterials id={source.id} />
            {first && <p className="mt-2 max-w-[75ch] text-md leading-relaxed">{first}</p>}
            {(source.excerpt || other.length > 0) && (
              <details className="max-w-[75ch] text-md" open={highlighted}>
                <summary className="cursor-pointer py-2 font-semibold text-accent-text">
                  {other.length ? "More findings" : "Read the summary"}
                  <span className="sr-only"> for {source.title}</span>
                </summary>
                {!!other.length && (
                  <ul className="mb-2 list-disc space-y-1 pl-5">
                    {other.map(label => <li key={label}>{label}</li>)}
                  </ul>
                )}
                {source.excerpt && <p className="leading-relaxed">{source.excerpt}</p>}
              </details>
            )}
          </div>
        );
      })}
    </div>
  );
}
