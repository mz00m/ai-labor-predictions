import Link from "next/link";
import SourceList from "@/components/SourceList";
import type { Prediction } from "@/lib/types";
import { wageSections, wageTitle } from "@/lib/wage-evidence";

import styles from "../VisualFirst.module.css";

const linkStyle = "font-semibold text-[var(--accent)] underline underline-offset-4";

export default function WageEvidence({ prediction }: { prediction: Prediction }) {
  return (
    <article className={styles.detail}>
      <header className={styles.heading}>
        <nav aria-label="Breadcrumb"><Link href="/predictions">← Research charts</Link></nav>
        <h1 className="publication-title">{wageTitle}</h1>
      </header>
      <figure className={styles.wageFigure} aria-labelledby="wage-baseline">
        <figcaption id="wage-baseline">
          <strong>Typical weekly pay rose in dollars, fell after inflation</strong>
          <span className={styles.measure}>Median: $1,232 a week in Q3 2026. U.S. full-time wage and salary workers; bars compare with Q3 2025.</span>
        </figcaption>
        <div className={styles.wageRow}>
          <span>Before inflation</span>
          <span className={styles.wageTrack} aria-hidden="true"><span className={styles.wageHalf} /><span className={styles.wageHalf}><span className={styles.nominalBar} style={{ width: "50%" }} /></span></span>
          <strong>+1.5%</strong>
        </div>
        <div className={styles.wageRow}>
          <span>After inflation</span>
          <span className={styles.wageTrack} aria-hidden="true"><span className={styles.wageHalf}><span className={styles.realBar} style={{ width: "70%" }} /></span><span className={styles.wageHalf} /></span>
          <strong>−2.1%</strong>
        </div>
        <div className={`${styles.wageRow} ${styles.wageAxis}`} aria-hidden="true"><span /><span><span>−3%</span><span>0%</span><span>+3%</span></span></div>
        <div className={styles.plotFooter}>
          <p>National baseline, not an estimate of AI’s effect on pay.</p>
          <a href={wageSections[0].entries[0].url}>BLS Tables 1 and 2 ↗</a>
        </div>
      </figure>

      {wageSections.slice(1).map(({ label, entries }, index) => (
        <section key={label} aria-labelledby={`wage-section-${index}`} className="space-y-3">
          <h2 id={`wage-section-${index}`} className="text-2xl font-bold">{label}</h2>
          <div className={entries.length > 1 ? "grid gap-3 sm:grid-cols-3" : "max-w-2xl"}>
            {entries.map((entry) => (
              <div className="rounded-xl border border-card bg-[var(--card)] p-4 sm:p-5" key={entry.source}>
                <p className="text-sm font-bold text-[var(--muted)]">{entry.source}</p>
                <h3 className="mt-2 text-xl font-bold">{entry.headline}</h3>
                <details className="my-2 text-sm leading-relaxed">
                  <summary className="cursor-pointer text-[var(--muted)]">What this measures</summary>
                  <p className="mt-2">{entry.note}</p>
                </details>
                <a className={linkStyle} href={entry.url}>{entry.link}</a>
              </div>
            ))}
          </div>
        </section>
      ))}

      <details id="sources" className="rounded-xl border border-card px-4 py-3 sm:px-6">
        <summary className="cursor-pointer py-1 font-bold">Research archive and sources ({prediction.sources.length})</summary>
        <p className="my-3 max-w-2xl text-sm text-[var(--muted)]">
          The chart compares two national medians, not raises for the same workers. The figures are not seasonally adjusted.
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
