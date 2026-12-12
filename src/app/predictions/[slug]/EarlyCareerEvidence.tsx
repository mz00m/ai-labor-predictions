"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import EvidenceFilter from "@/components/EvidenceFilter";
import PredictionChart from "@/components/PredictionChart";
import SourceList from "@/components/SourceList";
import CareerLadder from "./CareerLadder";
import TrendBrief from "../TrendBrief";
import styles from "../VisualFirst.module.css";
import { getTierCounts } from "./early-career-counts";
import type { EvidenceTier, Prediction } from "@/lib/types";

const navLink = "text-[var(--accent)] font-semibold underline underline-offset-4";
const detailsBox = "rounded-xl border border-card px-4 py-3 sm:px-6";
const sourceLinks = {
  revelio: "https://www.reveliolabs.com/ai-labor-market-tracker/us/september-2026",
  stanford: "https://digitaleconomy.stanford.edu/app/uploads/2026/11/AIEI_MU_Nov26.pdf",
  cps: "https://arxiv.org/abs/2612.08082",
  stripe: "https://www.stripeeconomics.com/p/ai-work-from-home-and-the-young-graduate",
  adversarialHiring: "https://whitneyzhang.com/research/",
  bls: "https://www.bls.gov/web/empsit/cpseea08a.htm",
};

export default function EarlyCareerEvidence({ prediction }: { prediction: Prediction }) {
  const [tiers, setTiers] = useState<EvidenceTier[]>([1, 2, 3, 4]);
  const [highlight, setHighlight] = useState<string[]>([]);
  const sources = useRef<HTMLDetailsElement>(null);

  function openSource(ids: string[]) {
    if (sources.current) sources.current.open = true;
    setHighlight(ids);
    requestAnimationFrame(() => {
      const found = ids.map((id) => document.getElementById(`source-${id}`)).find(Boolean);
      (found ?? sources.current)?.scrollIntoView({ block: "center" });
    });
  }

  return (
    <article className={styles.detail}>
      <header className={styles.heading}>
        <nav aria-label="Breadcrumb"><Link href="/predictions">← Research charts</Link></nav>
        <h1 className="publication-title">Are AI-exposed jobs getting harder to start in?</h1>
      </header>

      <TrendBrief detail />

      <section aria-labelledby="early-career-compare" className="space-y-3">
        <h2 id="early-career-compare" className="text-2xl font-bold">Three different comparisons</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-card bg-[var(--card)] p-4 sm:p-5">
            <p className="text-sm font-bold text-[var(--muted)]">Revelio Labs · Since Oct. 2022</p>
            <h3 className="mt-2 text-2xl font-bold">20% relative gap</h3>
            <p className="my-2 text-sm leading-relaxed">
              Ages 22–25, most- vs. least-exposed jobs. Online profiles; not jobs lost.
            </p>
            <a href={sourceLinks.revelio} className={navLink}>September tracker, Fig. 3.3</a>
          </div>
          <div className="rounded-xl border border-card p-4 sm:p-5">
            <p className="text-sm font-bold text-[var(--muted)]">Stanford / ADP · One year</p>
            <h3 className="mt-2 text-2xl font-bold">4.2% lower</h3>
            <p className="my-2 text-sm leading-relaxed">
              Ages 22–25 in the most-exposed jobs. Payrolls, October 2026 vs. a year earlier.
            </p>
            <a href={sourceLinks.stanford} className={navLink}>November Stanford update</a>
          </div>
          <div className="rounded-xl border border-card p-4 sm:p-5">
            <p className="text-sm font-bold text-[var(--muted)]">BLS · U.S. baseline</p>
            <h3 className="mt-2 text-2xl font-bold">67.0% employed</h3>
            <p className="my-2 text-sm leading-relaxed">
              Ages 20–24 across all U.S. jobs. November 2026, up 1.2 points year over year.
            </p>
            <a href={sourceLinks.bls} className={navLink}>BLS age table (A-8a)</a>
          </div>
        </div>
      </section>

      <section aria-labelledby="early-career-survey" className="max-w-2xl">
        <h2 id="early-career-survey" className="text-xl font-bold">Do household surveys show the same pattern?</h2>
        <p className="mt-1 leading-relaxed text-[var(--muted)]">
          A <a className={navLink} href={sourceLinks.cps}>U.S. survey study by Manu Bhardwaj</a>{" "}
          found that the mix of jobs held by 22- to 25-year-olds shifted away from more AI-exposed
          occupations relative to workers aged 35–49. With ages 50–64 as the comparison, the result
          was inconclusive. The preprint tracks where people work, so it can’t tell us how many
          first jobs disappeared.
        </p>
      </section>

      <CareerLadder />

      <section aria-labelledby="early-career-causes" className="max-w-2xl border-l-2 border-[var(--accent)] pl-4">
        <h2 id="early-career-causes" className="text-xl font-bold">How much of this is AI?</h2>
        <p className="mt-1 leading-relaxed text-[var(--muted)]">
          The data don’t tell us how much. <a className={navLink} href={sourceLinks.adversarialHiring}>Adversarial Hiring</a>{" "}
          points to tougher résumé screening as one reason junior hiring can fall even if the work still needs doing.
        </p>
      </section>

      <section aria-label="Explore the evidence" className="space-y-3">
        <details className={detailsBox}>
          <summary className="cursor-pointer py-1 font-bold">Compare published estimates from other studies</summary>
          <p className="my-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Each dot is a published estimate, not a month of one national series. Bigger numbers indicate bigger gaps.
            Multiple dots can come from the same research team or a revised dataset. Some points convert related measures;
            the chart is a research archive, not a single estimate of job loss.
          </p>
          <EvidenceFilter selectedTiers={tiers} onChange={setTiers} tierCounts={getTierCounts(prediction.sources)} />
          <PredictionChart
            history={prediction.history} sources={prediction.sources} selectedTiers={tiers}
            unit="%" yAxisMin={0} yAxisMax={25} category={prediction.category} showTrendLine={false} connectStudyPoints={false}
            onDotClick={openSource} chartLabel="Published estimates of relative early-career employment gaps"
          />
        </details>

        <details className={detailsBox}>
          <summary className="cursor-pointer py-1 font-bold">What could explain the slowdown?</summary>
          <div className="my-3 max-w-2xl text-sm">
        <p className="mt-1 leading-relaxed text-[var(--muted)]">
          We don’t know. A <a className={navLink} href={sourceLinks.stripe}>separate Stripe Economics analysis</a>{" "}
          found that remote-work patterns could account for much of the employment decline among recent college graduates
          in its data, with no statistically detectable AI-exposure effect. That’s a different group, not a direct rebuttal.
        </p>
        <p className="mt-3 leading-relaxed text-[var(--muted)]">
          In a <a className={navLink} href="https://dev.lead.nc.gov/Employer-Needs-Survey/PDF/Employer_Needs_Survey_Report_2026.pdf#page=21">North Carolina employer survey</a>, 95% of AI users reported no AI-related change in total headcount.
          Among employers expecting demand to change, more expected it to fall than rise for entry-level and lower-skilled workers.
          Those are state survey responses, not a count of junior hires.
        </p>
        <h3 className="mt-4 font-bold">Fewer hires doesn’t always mean fewer jobs to do</h3>
        <p className="mt-1 leading-relaxed text-[var(--muted)]">
          AI may change who gets through the hiring process, even where employers still need the work done. In the working paper{" "}
          <a className={navLink} href={sourceLinks.adversarialHiring}>Adversarial Hiring</a>, Whitney Zhang and Arjun Ramani
          find that as AI-assisted résumés became harder to tell apart, employers in occupations with fewer hard-to-fake signals
          leaned more on experience, credentials and referrals, ran more intensive interviews, and hired fewer entry-level workers.
          That’s a different mechanism from AI taking over junior tasks. Both could be happening; the employment comparisons above
          don’t tell us how much each explains.
        </p>
        <p className="mt-3 leading-relaxed text-[var(--muted)]">
          <a className={navLink} href="https://www.iza.org/en/publications/dp/18723">An IZA working paper</a> found that some software job titles
          stayed the same, but ads increasingly asked for more experience.
        </p>
          </div>
        </details>

        <details className={detailsBox}>
          <summary className="cursor-pointer py-1 font-bold">Why the studies don’t line up</summary>
          <ul className="my-3 space-y-2 pl-5 text-sm leading-relaxed text-[var(--muted)] list-disc">
            <li><strong>More than one Revelio number.</strong> The 19% and 20% results are updates from the same profile-based tracker, not independent studies. The chart retains both releases.</li>
            <li><strong>More than one Stanford number.</strong> Its August study separately reported a 19% relative shortfall for ages 22–25, using payroll data through June 2026. That is not its October year-over-year result above.</li>
            <li><strong>Different methods.</strong> Online profiles can be revised after a person changes jobs. Payroll, job-posting, and survey data count different things. Exposure is about what AI might do, not proof that employers used it.</li>
          </ul>
          <Link href="/methodology#limitations" className={navLink}>See the site’s methodology</Link>
        </details>

        <details ref={sources} className={detailsBox} id="sources">
          <summary className="cursor-pointer py-1 font-bold">All sources and supporting findings ({prediction.sources.length})</summary>
          <div className="pt-4">
            <SourceList sources={prediction.sources} selectedTiers={[1, 2, 3, 4]} highlightedSourceIds={highlight} overlays={prediction.overlays} />
          </div>
        </details>
      </section>

      <p className="max-w-2xl text-sm text-[var(--muted)]">
        Exploring a specific job? <Link href="/task-visualizer" className={navLink}>Compare tasks by occupation</Link>.
        {" "}Know evidence we’re missing? <Link href="/suggest" className={navLink}>Suggest a source</Link>.
      </p>
    </article>
  );
}
