import Link from "next/link";
import SourceList from "@/components/SourceList";
import type { Prediction } from "@/lib/types";
import { wageDescription, wageSections, wageTitle } from "@/lib/wage-evidence";

const linkStyle = "font-semibold text-[var(--accent)] underline underline-offset-4";

export default function WageEvidence({ prediction }: { prediction: Prediction }) {
  return (
    <article className="max-w-4xl space-y-9">
      <nav aria-label="Breadcrumb" className="text-sm text-[var(--muted)]">
        <Link href="/predictions" className={linkStyle}>Predictions</Link> / Wages
      </nav>
      <header className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">U.S. labor market · Wages</p>
        <h1 className="text-4xl font-extrabold leading-tight text-heading sm:text-6xl">{wageTitle}</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-[var(--muted)]">{wageDescription}</p>
      </header>

      {wageSections.map(({ label, entries }, index) => (
        <section key={label} aria-labelledby={`wage-section-${index}`} className="space-y-3">
          <h2 id={`wage-section-${index}`} className="text-2xl font-bold">{label}</h2>
          <div className={entries.length > 1 ? "grid gap-3 sm:grid-cols-3" : "max-w-2xl"}>
            {entries.map((entry) => (
              <div className="rounded-xl border border-card bg-[var(--card)] p-4 sm:p-5" key={entry.source}>
                <p className="text-sm font-bold text-[var(--muted)]">{entry.source}</p>
                <h3 className="mt-2 text-xl font-bold">{entry.headline}</h3>
                <p className="my-2 text-sm leading-relaxed">{entry.note}</p>
                <a className={linkStyle} href={entry.url}>{entry.link}</a>
              </div>
            ))}
          </div>
        </section>
      ))}

      <details id="sources" className="rounded-xl border border-card px-4 py-3 sm:px-6">
        <summary className="cursor-pointer py-1 font-bold">Research archive and sources ({prediction.sources.length})</summary>
        <p className="my-3 max-w-2xl text-sm text-[var(--muted)]">
          The old headline blended advertised pay, actual wages and forecasts. We no longer display it as a single estimate.
          Earlier sources and findings are retained here. Their measures and time periods differ.
        </p>
        <SourceList sources={prediction.sources} selectedTiers={[1, 2, 3, 4]} overlays={prediction.overlays} />
      </details>
      <p className="text-sm text-[var(--muted)]">
        <Link className={linkStyle} href="/predictions/entry-level-wage-impact">Explore entry-level wage research</Link>
        {" · "}
        <Link className={linkStyle} href="/suggest">Suggest a source</Link>
      </p>
    </article>
  );
}
