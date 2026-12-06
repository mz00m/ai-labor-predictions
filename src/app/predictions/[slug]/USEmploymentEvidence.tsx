import Link from "next/link";
import SourceList from "@/components/SourceList";
import type { Prediction } from "@/lib/types";
import { usEmploymentDescription, usEmploymentFinding, usEmploymentTitle } from "@/lib/us-employment-evidence";

const link = "font-semibold text-accent-text underline underline-offset-4";

export default function USEmploymentEvidence({ prediction }: { prediction: Prediction }) {
  return (
    <article className="max-w-4xl space-y-10">
      <header>
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-[var(--muted)]">
          <Link href="/predictions" className={link}>Charts</Link> / U.S. employment
        </nav>
        <h1 className="publication-title">{usEmploymentTitle}</h1>
        <p className="publication-deck">{usEmploymentDescription}</p>
      </header>

      <section aria-labelledby="us-observed" className="border-y border-divider py-5">
        <p className="text-sm font-semibold text-[var(--muted)]">Observed nationally · U.S. household survey through October 2026</p>
        <h2 id="us-observed" className="mt-2 text-heading-xl font-serif font-bold text-heading">{usEmploymentFinding}</h2>
        <p className="my-3 max-w-2xl">
          The Budget Lab tracks employment, unemployment and the mix of occupations to look for changes at the national level.
          It has not found a broad break tied to AI so far. This is not a count of layoffs and does not mean the effect on every group is zero.
        </p>
        <a className={link} href="https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/">Open the Budget Lab’s national tracker</a>
      </section>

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
