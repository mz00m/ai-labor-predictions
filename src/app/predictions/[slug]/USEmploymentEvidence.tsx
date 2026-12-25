import ForecastHistory from "./ForecastHistory";
import { forecastHistories } from "./forecast-history";
import GrowthSnapshot from "@/components/growth/GrowthSnapshot";
import Link from "next/link";
import { hiringContext, latestDecline } from "@/lib/early-career-evidence";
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

      <figure aria-label="U.S. employment and young workers">
        <dl className={styles.evidenceLanes}>
          <div className={styles.evidenceLane}>
            <dt>National employment</dt>
            <dd>{usEmploymentFinding}<small>U.S. household survey through November 2026</small></dd>
          </div>
          <div className={styles.evidenceLane}>
            <dt>Young workers in selected jobs</dt>
            <dd>{latestDecline}% fewer workers<small>Ages 22–25 in jobs AI could change most. Stanford compared the same employers in November 2025 and 2026.</small></dd>
          </div>
          <div className={styles.evidenceLane}>
            <dt>What caused the drop?</dt>
            <dd>AI’s role is uncertain<small>Hiring was already slowing in exposed fields before ChatGPT. Changes in how employers screen applicants may also matter.</small></dd>
          </div>
        </dl>
        <figcaption className={styles.plotFooter}>
          <Link className={link} href="/reality-check">AI jobs reality check</Link>
          <Link className={link} href={hiringContext}>See the hiring studies</Link>
          <a href="https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/">Yale’s U.S. tracker ↗</a>
        </figcaption>
      </figure>

      <GrowthSnapshot />

      <ForecastHistory {...forecastHistories["overall-us-displacement"]} />

      <section aria-labelledby="employer-expectations">
        <h2 id="employer-expectations" className="font-serif text-heading-sm font-bold text-heading">What employers expect worldwide</h2>
        <p className="my-2 max-w-2xl">Employers expect <strong>89 million more jobs</strong> worldwide by 2032. They foresee 217 million jobs created and 128 million lost. The forecast includes changes beyond AI.</p>
        <dl className={styles.evidenceLanes} aria-label="World Economic Forum global employer forecasts, by edition">
          {employerOutlooks.map((row) => (
            <div key={row.edition} className={styles.evidenceLane}>
              <dt><a className={link} href={row.source}>{row.edition} edition</a> · by {row.through}</dt>
              <dd>{row.net} net<small>{row.netJobs} net jobs · {row.created} created · {row.displaced} displaced</small><small>{row.covered} jobs covered · published {row.published}</small></dd>
            </div>
          ))}
        </dl>
        <p className="my-3 max-w-2xl text-sm text-[var(--muted)]">Each <a className={link} href="https://www.weforum.org/media/future-of-jobs-report-2027-89-million-net-new-jobs-2032">World Economic Forum survey</a> covers different employers and years.</p>
        <a className={link} href="https://www.weforum.org/publications/the-future-of-jobs-report-2027/4-job-transitions-outlook">Which skills transfer to new jobs?</a>
      </section>

      <section aria-labelledby="public-expectations">
        <h2 id="public-expectations" className="font-serif text-heading-sm font-bold text-heading">What the U.S. public expects</h2>
        <p className="my-2 max-w-2xl">In 2026, <strong>71% of U.S. adults</strong> told Pew they expected AI to reduce jobs over the next 20 years, up from 64% in 2024.</p>
        <a className={link} href="https://www.pewresearch.org/chart/more-americans-think-ai-will-take-peoples-jobs-than-2-years-ago/">Compare the two Pew surveys</a>
      </section>

      <details id="sources" className="border-y border-divider py-4">
        <summary className="cursor-pointer font-semibold">Sources ({prediction.sources.length})</summary>
        <p className="my-3 max-w-2xl text-sm text-[var(--muted)]">
          We removed the old headline estimate because it combined forecasts, productivity gains and job counts.
        </p>
        <SourceList sources={prediction.sources} selectedTiers={[1, 2, 3, 4]} overlays={prediction.overlays} />
      </details>
    </article>
  );
}
