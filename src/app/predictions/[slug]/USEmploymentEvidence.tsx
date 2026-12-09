import Link from "next/link";
import SourceList from "@/components/SourceList";
import type { Prediction } from "@/lib/types";
import { usEmploymentFinding, usEmploymentTitle } from "@/lib/us-employment-evidence";

import styles from "../VisualFirst.module.css";

const link = "font-semibold text-accent-text underline underline-offset-4";

// Publisher-reported shares; the covered job universe and forecast window change by edition.
const employerOutlooks = [
  { edition: "2023", published: "April 2023", through: 2027, covered: "673M",
    created: "69M", displaced: "83M", net: "−2%", netJobs: "−14M",
    source: "https://www.weforum.org/publications/the-future-of-jobs-report-2023" },
  { edition: "2025", published: "January 2025", through: 2030, covered: "1.2B",
    created: "170M", displaced: "92M", net: "+7%", netJobs: "+78M",
    source: "https://www.weforum.org/publications/the-future-of-jobs-report-2025/2-jobs-outlook" },
  { edition: "2027", published: "December 2026", through: 2032, covered: "1.48B",
    created: "217M", displaced: "128M", net: "+6%", netJobs: "+89M",
    source: "https://www.weforum.org/publications/the-future-of-jobs-report-2027/2-jobs-outlook" },
] as const;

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

      <section aria-labelledby="employer-expectations">
        <h2 id="employer-expectations" className="font-serif text-heading-sm font-bold text-heading">How employer expectations have changed</h2>
        <p className="my-2 max-w-2xl">In the latest World Economic Forum report, employers expect more jobs to be created and more to be displaced than in the 2025 edition. The net gain is larger in headcount, but smaller as a share of the jobs covered.</p>
        <dl className={styles.evidenceLanes} aria-label="World Economic Forum global employer forecasts, by edition">
          {employerOutlooks.map((row) => (
            <div key={row.edition} className={styles.evidenceLane}>
              <dt><a className={link} href={row.source}>{row.edition} edition</a> · by {row.through}</dt>
              <dd>{row.net} net<small>{row.netJobs} net jobs · {row.created} created · {row.displaced} displaced</small><small>{row.covered} jobs covered · published {row.published}</small></dd>
            </div>
          ))}
        </dl>
        <p className="my-3 max-w-2xl text-sm text-[var(--muted)]">These are rolling forecasts across multiple global trends, not observed outcomes or estimates of AI alone. The employers, jobs covered and target years differ by edition, so this is not a like-for-like trend.</p>
        <a className={link} href="https://www.weforum.org/publications/the-future-of-jobs-report-2027/4-job-transitions-outlook">See where skills could transfer</a>
      </section>

      <section aria-labelledby="public-expectations">
        <h2 id="public-expectations" className="font-serif text-heading-sm font-bold text-heading">What the U.S. public expects</h2>
        <p className="my-2 max-w-2xl"><strong>64% in 2024 → 71% in 2026.</strong> More U.S. adults told Pew they expected AI to lead to fewer U.S. jobs over the next 20 years. That is public opinion, not a forecast of how many jobs will be lost.</p>
        <a className={link} href="https://www.pewresearch.org/chart/more-americans-think-ai-will-take-peoples-jobs-than-2-years-ago/">Compare the two Pew surveys</a>
      </section>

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
