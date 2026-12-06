import Link from "next/link";
import SourceList from "@/components/SourceList";
import type { Prediction } from "@/lib/types";
import { usEmploymentFinding, usEmploymentTitle } from "@/lib/us-employment-evidence";

import styles from "../VisualFirst.module.css";

const link = "font-semibold text-accent-text underline underline-offset-4";

export default function USEmploymentEvidence({ prediction }: { prediction: Prediction }) {
  return (
    <article className={styles.detail}>
      <header className={styles.heading}>
        <nav aria-label="Breadcrumb"><Link href="/predictions">← Research charts</Link></nav>
        <h1 className="publication-title">{usEmploymentTitle}</h1>
      </header>

      <figure aria-label="What three types of jobs evidence can tell us">
        <dl className={styles.evidenceLanes}>
          <div className={styles.evidenceLane}>
            <dt>National employment</dt>
            <dd>{usEmploymentFinding}<small>U.S. household survey through October 2026</small></dd>
          </div>
          <div className={styles.evidenceLane}>
            <dt>One early-career group</dt>
            <dd>−4.2% year over year<small>Ages 22–25 in the most AI-exposed jobs in the October Stanford/ADP sample</small></dd>
          </div>
          <div className={styles.evidenceLane}>
            <dt>Future scenarios</dt>
            <dd>Not a count of jobs lost today<small>Employer expectations and model results address a different question</small></dd>
          </div>
        </dl>
        <figcaption className={styles.plotFooter}>
          <p>These findings are not comparable on one scale. No national break does not mean every group is unaffected.</p>
          <a href="https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/">Open the national tracker ↗</a>
        </figcaption>
      </figure>

      <div className="grid gap-6 sm:grid-cols-2">
        <section aria-labelledby="us-early">
          <h2 id="us-early" className="font-serif text-heading-sm font-bold text-heading">The early-career picture differs</h2>
          <p className="my-2">
            In the Stanford/ADP payroll sample, employment among 22–25-year-olds in the most AI-exposed occupations was down
            4.2% year over year in October 2026. That is a cohort result, not a national jobs count or a causal estimate.
          </p>
          <Link className={link} href="/predictions/early-career-employment-decline">Compare the early-career studies</Link>
        </section>
        <section aria-labelledby="us-scenarios">
          <h2 id="us-scenarios" className="font-serif text-heading-sm font-bold text-heading">Forecasts answer a different question</h2>
          <p className="my-2">
            <strong>Gross displacement</strong> counts jobs employers expect to eliminate. <strong>Net change</strong> subtracts
            those from expected job creation. Neither is a measure of U.S. layoffs today. For example, the World Economic Forum
            collects employer expectations worldwide, covering shifts beyond AI.
          </p>
          <a className={link} href="https://www.weforum.org/media/future-of-jobs-report-2027-89-million-net-new-jobs-2032">See the global employer survey</a>
        </section>
      </div>

      <details id="sources" className="border-y border-divider py-4">
        <summary className="cursor-pointer font-semibold">Research archive and sources ({prediction.sources.length})</summary>
        <p className="my-3 max-w-2xl text-sm text-[var(--muted)]">
          The previous headline combined observed indicators, estimates of future job changes, and measures such as productivity that do not count jobs.
          The original sources are retained below; we no longer present the blend as an estimate of U.S. jobs lost.
        </p>
        <SourceList sources={prediction.sources} selectedTiers={[1, 2, 3, 4]} overlays={prediction.overlays} />
      </details>
    </article>
  );
}
