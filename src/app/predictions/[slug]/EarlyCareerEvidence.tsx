"use client";

import { rampStudy } from "@/lib/job-flows-us";
import Link from "next/link";
import { hiringPaper, latestDecline } from "@/lib/early-career-evidence";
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
  newYorkFed: "https://libertystreeteconomics.newyorkfed.org/2026/05/do-job-postings-show-early-labor-market-effects-of-ai/",
  table: "https://drive.google.com/file/d/1_u30ecKI2NnLjyE7fbSLbcpKF-njASfb/view?usp=sharing",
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

      <section aria-labelledby="early-career-causes" className="max-w-2xl border-l-2 border-[var(--accent)] pl-4 space-y-3 leading-relaxed">
        <h2 id="early-career-causes" className="scroll-mt-24 text-2xl font-bold">What could explain the decline?</h2>
        <p>
          If a company hires fewer beginners as people leave, its workforce can shrink without a single layoff.
          Stanford groups jobs by the tasks AI could do. The payroll records don’t show which employers used AI or how many people it replaced.
        </p>
        <p>
          <strong>Hiring was already slowing.</strong>{" "}
          The <a className={navLink} href={sourceLinks.newYorkFed}>New York Fed</a> found that job postings in occupations more exposed to AI
          were already losing ground relative to other occupations before ChatGPT launched.
          That study covered job ads for workers of all ages.
        </p>
        <p>
          <strong>AI can change who gets hired.</strong>{" "}
          In <a className={navLink} href={hiringPaper}><i>Adversarial Hiring</i></a>, Arjun Ramani and Whitney Zhang found that
          as AI-assisted résumés became harder to tell apart, some employers relied more on experience and referrals.
          That made it harder for beginners to get hired, even when the work still needed doing.
        </p>
        <p className="text-md text-[var(--muted)]">
          In <a className={navLink} href={sourceLinks.table}>Table 3A</a>, the authors estimate that these screening changes could explain
          about one-fifth of the slowdown in entry-level hiring relative to experienced hiring from 2022 to 2025.
          That estimate covers new hires. It can’t be applied to Stanford’s {latestDecline}% change in the number of people employed.
        </p>
      </section>

      <section aria-labelledby="early-career-compare" className="space-y-3">
        <h2 id="early-career-compare" className="text-2xl font-bold">What other data show</h2>
        <p className="max-w-2xl text-sm leading-relaxed"><strong>Education matters.</strong> <a className={navLink} href="https://agglomerations.eig.org/p/ten-facts-about-the-job-market-for">EIG’s December 24 analysis</a> finds employment rates for U.S. 22–29-year-olds without college degrees fell since 2024, especially among women, while rates for degree holders were broadly flat. Falling labor force participation mattered more than rising unemployment among young noncollege men and women. The comparisons do not isolate AI. <Link className={navLink} href="/reality-check">Compare employment rates by age and education</Link></p>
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
        <figure className="max-w-2xl border-t border-card pt-4 space-y-2">
          <figcaption className="font-semibold">France: fewer new permanent contracts, ages 21–29</figcaption>
          <p className="text-sm text-[var(--muted)]">Change in monthly hires, November 2022 to March 2026</p>
          {[{label: "Most exposed", change: 28.3}, {label: "Least exposed", change: 7.5}].map(({label, change}) => (
            <div key={label} className="grid grid-cols-[7.5rem_1fr_3.7rem] items-center gap-2 text-sm">
              <span>{label}</span><span className="h-3 rounded-sm bg-[var(--foreground)]/10" aria-hidden="true"><span className="block h-full rounded-sm bg-[var(--accent)]" style={{width: `${change / 30 * 100}%`}} /></span><strong className="text-right tabular-nums">−{change}%</strong>
            </div>
          ))}
          <p className="text-sm leading-relaxed">Contract endings fell too. The study does not identify how much AI caused or show how many jobs were lost. <a className={navLink} href="https://heclift.github.io/website/files/papers/LIFT_PolicyPaper_2026-02_en.pdf#page=4">LIFT / Banque de France</a></p>
        </figure>
      </section>

      <section className="max-w-2xl">
        <h2 className="text-xl font-bold">Where did entry-level jobs grow?</h2>
        <p className="mt-2">Among firms that spent the most on AI per worker, entry-level staffing was <strong>{rampStudy.entry}% higher</strong> on average in the first two years than at similar firms that adopted later.</p>
        <p className="my-2 text-sm">These firms were already growing fast. Ramp and Revelio tracked job levels, while Stanford grouped workers by age.</p>
        <nav className="flex flex-wrap gap-x-5 text-sm [&>a]:inline-flex [&>a]:items-center [&>a]:min-h-11">
          <a className={navLink} href={rampStudy.url}>Ramp and Revelio · Table 3</a>
          <Link className={navLink} href="/growth#hiring">Who’s hiring?</Link>
          <Link className={navLink} href="/jobs#growing">Growing jobs</Link>
        </nav>
        <p className="mt-3 text-sm leading-relaxed">In a <a className={navLink} href="https://arxiv.org/abs/2611.34099">German randomized manager survey</a>, complex tasks reduced willingness to use AI instead of a junior hire by 0.54 points on a five-point scale. These were hypothetical decisions.</p>
        <p className="mt-3 text-sm leading-relaxed"><a className={navLink} href="https://www.ifo.de/DocDL/cesifo1_wp13213.pdf#page=33">French administrative hiring research</a> estimated IT specialist hires fell 23% relative to occupations with negligible prior IT requirements after late 2023. The estimate covers all ages and does not isolate observed AI adoption.</p>
        <p className="mt-3 text-sm leading-relaxed">In <a className={navLink} href="https://www.strada.org/stories/entry-level-hiring-in-the-ai-era-from-ai-agents-to-a-shifting-career-ladder">Strada’s fall employer survey</a>, 44% of 3,072 entry-level employers exploring AI said it increased junior hiring in 2026; 11% said it decreased hiring. These reports do not tell us the net number of jobs.</p>
      </section>

      <section aria-labelledby="early-career-survey" className="max-w-2xl">
        <h2 id="early-career-survey" className="text-xl font-bold">Are young workers moving into different fields?</h2>
        <p className="mt-2 text-sm leading-relaxed"><a className={navLink} href="https://arxiv.org/abs/2612.29231">PISA surveys across 59 countries and territories</a> show the share of 15-year-olds with valid occupational responses expecting CS/IT careers fell from 6.2% in 2022 to 4.7% in 2025. Expectations are not enrollment or hires; the analysis does not isolate AI’s effect.</p>
        <p className="mt-1 leading-relaxed text-[var(--muted)]">
          A <a className={navLink} href={sourceLinks.cps}>U.S. household survey study</a> found a shift away from jobs where AI can do more tasks.
          The shift was clearer when researchers compared workers ages 22–25 with those ages 35–49 than with those ages 50–64.
        </p>
      </section>

      <CareerLadder />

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
          <summary className="cursor-pointer py-1 font-bold">What else do we know about hiring?</summary>
          <div className="my-3 max-w-2xl text-sm">
        <p className="mt-1 leading-relaxed text-[var(--muted)]">
          In <a className={navLink} href="https://www.bls.gov/news.release/hsgec.t03.htm">BLS data released December 16</a>, 70.1% of 2025 bachelor’s degree recipients ages 20–29 were employed in December 2025; 13.8% of those in the labor force were unemployed. The survey was delayed from October, so BLS warns against comparing it with prior October results. These are not AI effects.
        </p>
        <p className="mt-3 leading-relaxed text-[var(--muted)]">
          <a className={navLink} href="https://www.reveliolabs.com/blog/entry-level-jobs-fab-10-openings">Revelio’s marketing-team analysis</a> of ten large tech employers shows average weekly active U.S. junior and entry-level job ads fell from about 19,900 to 18,800 between fall 2023 and fall 2026, while experienced-role ads rose from 18,400 to 47,300. The junior share fell from 52% to 28.4%. These modeled job ads are not hires; the analysis does not isolate AI.
        </p>
        <p className="mt-1 leading-relaxed text-[var(--muted)]">
          <a className={navLink} href={sourceLinks.stripe}>Stripe Economics</a> found that employment fell more for U.S. graduates ages 22–26 in occupations with more remote work. The analysis can’t establish whether remote work caused the difference.
        </p>
        <p className="mt-3 leading-relaxed text-[var(--muted)]">
          In a <a className={navLink} href="https://dev.lead.nc.gov/Employer-Needs-Survey/PDF/Employer_Needs_Survey_Report_2026.pdf#page=21">North Carolina employer survey</a>, 95% of AI users reported no AI-related change in total headcount.
          More expected demand for entry-level workers to fall than rise.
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
            <li>Stanford’s 19% gap through June 2026 compares groups of jobs. Its {latestDecline}% decline compares employment in the most exposed jobs in November 2026 with November 2025.</li>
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
