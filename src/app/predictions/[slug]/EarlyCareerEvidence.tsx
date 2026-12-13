"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import EvidenceFilter from "@/components/EvidenceFilter";
import PredictionChart from "@/components/PredictionChart";
import SourceList from "@/components/SourceList";
import CareerLadder from "./CareerLadder";
import TrendBrief from "../TrendBrief";
import { chartTitle } from "../chart-copy";
import styles from "../VisualFirst.module.css";
import { getTierCounts } from "./early-career-counts";
import type { EvidenceTier, Prediction } from "@/lib/types";

const navLink = "text-[var(--accent)] font-semibold underline underline-offset-4";
const detailsBox = "rounded-xl border border-card px-4 py-3 sm:px-6";
const sourceLinks = {
  revelio: "https://www.reveliolabs.com/ai-labor-market-tracker/us/september-2026",
  cps: "https://arxiv.org/abs/2612.08082",
  stripe: "https://www.stripeeconomics.com/p/ai-work-from-home-and-the-young-graduate",
  adversarialHiring: "https://whitneyzhang.com/research/",
  bls: "https://www.bls.gov/web/empsit/cpseea08a.htm",
};

export default function EarlyCareerEvidence({ prediction }: { prediction: Prediction }) {
  const [tiers, setTiers] = useState<EvidenceTier[]>([1, 2, 3, 4]);
  const [highlight, setHighlight] = useState<string[]>([]);
  const sources = useRef<HTMLDetailsElement>(null);
  const gaps = prediction.history.filter(p => !p.isProxy && p.dataType === "observed"
    && p.sourceIds.some(id => id === "brynjolfsson-chandar-chen-2026-08" || id.startsWith("revelio-"))
    && tiers.includes(p.evidenceTier));

  function openSource(ids: string[]) {
    if (sources.current) sources.current.open = true;
    setHighlight(ids);
    requestAnimationFrame(() => {
      const found = ids.map((id) => document.getElementById(`source-${id}`)).find(Boolean);
      found?.querySelector("a")?.focus({ preventScroll: true });
      (found ?? sources.current)?.scrollIntoView({ block: "center" });
    });
  }

  return (
    <article className={styles.detail}>
      <header className={styles.heading}>
        <nav aria-label="Breadcrumb"><Link href="/predictions">← Research charts</Link></nav>
        <h1 className="publication-title">{chartTitle(prediction)}</h1>
      </header>

      <TrendBrief detail />

      <section aria-labelledby="early-career-compare" className="space-y-3">
        <h2 id="early-career-compare" className="text-2xl font-bold">What other data show</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-card bg-[var(--card)] p-4 sm:p-5">
            <p className="text-sm font-bold text-[var(--muted)]">Revelio online profiles · Since Oct. 2022</p>
            <h3 className="mt-2 text-2xl font-bold">20% gap</h3>
            <p className="my-2 text-sm leading-relaxed">
              For ages 22–25, employment in jobs AI could change most lagged behind jobs it could change least.
            </p>
            <a href={sourceLinks.revelio} className={navLink}>September tracker, Fig. 3.3</a>
          </div>
          <div className="rounded-xl border border-card p-4 sm:p-5">
            <p className="text-sm font-bold text-[var(--muted)]">U.S. Bureau of Labor Statistics</p>
            <h3 className="mt-2 text-2xl font-bold">67.0% employed</h3>
            <p className="my-2 text-sm leading-relaxed">
              For Americans ages 20–24 in November 2026, up 1.2 percentage points in a year.
            </p>
            <a href={sourceLinks.bls} className={navLink}>BLS age table (A-8a)</a>
          </div>
        </div>
      </section>

      <section aria-labelledby="early-career-survey" className="max-w-2xl">
        <h2 id="early-career-survey" className="text-xl font-bold">Are young workers moving into different fields?</h2>
        <p className="mt-1 leading-relaxed text-[var(--muted)]">
          A <a className={navLink} href={sourceLinks.cps}>U.S. household survey study</a> found a shift away from jobs where AI can do more tasks.
          The shift was clearer when researchers compared workers ages 22–25 with those ages 35–49 than with those ages 50–64.
        </p>
      </section>

      <CareerLadder />

      <section aria-labelledby="early-career-causes" className="max-w-2xl border-l-2 border-[var(--accent)] pl-4">
        <h2 id="early-career-causes" className="text-xl font-bold">Did AI cause the drop?</h2>
        <p className="mt-1 leading-relaxed text-[var(--muted)]">
          It’s unclear. <a className={navLink} href={sourceLinks.adversarialHiring}>Adversarial Hiring</a>{" "}
          points to tougher résumé screening as another reason fewer people get hired for their first job.
        </p>
      </section>

      <section aria-label="Explore the evidence" className="space-y-3">
        <details className={detailsBox}>
          <summary className="cursor-pointer py-1 font-bold">Compare studies</summary>
          <p className="my-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Each dot compares employment for ages 22–25 in occupations with high and low AI exposure.
            Two dots are updates of the same Revelio study. Select a dot to see its source.
            The list below also includes studies of college majors and industries, which answer different questions.
          </p>
          <EvidenceFilter selectedTiers={tiers} onChange={setTiers} tierCounts={getTierCounts(prediction.sources)} />
          {gaps.length ? <PredictionChart
            history={gaps} sources={prediction.sources} selectedTiers={tiers}
            unit="%" yAxisMin={0} yAxisMax={25} category={prediction.category} showTrendLine={false} connectStudyPoints={false}
            onDotClick={openSource} chartLabel="Published estimates of relative early-career employment gaps"
          /> : <p className="mt-3">No employment gap estimates match these filters.</p>}
        </details>

        <details className={detailsBox}>
          <summary className="cursor-pointer py-1 font-bold">What could explain the slowdown?</summary>
          <div className="my-3 max-w-2xl text-sm">
        <p className="mt-1 leading-relaxed text-[var(--muted)]">
          <a className={navLink} href={sourceLinks.stripe}>Stripe Economics</a> found that changes in remote work could explain much of the decline among recent college graduates.
        </p>
        <p className="mt-3 leading-relaxed text-[var(--muted)]">
          In a <a className={navLink} href="https://dev.lead.nc.gov/Employer-Needs-Survey/PDF/Employer_Needs_Survey_Report_2026.pdf#page=21">North Carolina employer survey</a>, 95% of AI users reported no AI-related change in total headcount.
          More expected demand for entry-level workers to fall than rise.
        </p>
        <p className="mt-3 leading-relaxed text-[var(--muted)]">
          <a className={navLink} href={sourceLinks.adversarialHiring}>Zhang and Ramani</a> found that as AI made résumés look more alike, some employers relied more on experience and referrals. They hired fewer entry-level workers.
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
            <li>Revelio’s 19% and 20% figures come from two updates to the same online profile study.</li>
            <li>Stanford’s 19% gap through June 2026 compares groups of jobs. Its 4.2% decline in October compares the same group a year apart.</li>
            <li>AI may be able to do a task even if the employer hasn’t tried it.</li>
          </ul>
          <Link href="/methodology#limitations" className={navLink}>See the site’s methodology</Link>
        </details>

        <details ref={sources} className={detailsBox} id="sources">
          <summary className="cursor-pointer py-1 font-bold">All sources ({prediction.sources.length})</summary>
          <div className="pt-4">
            <SourceList sources={prediction.sources} selectedTiers={[1, 2, 3, 4]} highlightedSourceIds={highlight} overlays={prediction.overlays} />
          </div>
        </details>
      </section>

      <p className="max-w-2xl text-sm text-[var(--muted)]">
        <Link href="/task-visualizer" className={navLink}>Find my job</Link>.
        {" "}<Link href="/suggest" className={navLink}>Suggest a source</Link>.
      </p>
    </article>
  );
}
