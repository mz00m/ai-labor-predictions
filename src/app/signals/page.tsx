"use client";

import GrowthSnapshot from "@/components/growth/GrowthSnapshot";
import { useState } from "react";
import {
  getSignalMetrics,
  getSignalTaxonomy,
  getMonthlyDownloads,
  getBLSEmployment,
  getHuggingFaceData,
  getGitHubActivity,
  getStackOverflowActivity,
  getLastFetchDate,
} from "@/lib/signal-data-loader";
import SignalHero from "@/components/signals/SignalHero";
import IndustryGrid from "@/components/signals/IndustryGrid";
import PackageTable from "@/components/signals/PackageTable";
import MethodologyNote from "@/components/signals/MethodologyNote";
import AutomationExplainer from "@/components/signals/AutomationExplainer";
import ProductivityPaths from "@/components/signals/ProductivityPaths";

const metrics = getSignalMetrics();
const taxonomy = getSignalTaxonomy();
const downloads = getMonthlyDownloads();
const bls = getBLSEmployment();
const payrollMonths = [...new Set(bls.series.flatMap((series) => series.data.at(-1)?.month ?? []))].sort();
const payrollPeriod = payrollMonths.map((month) =>
  new Date(month + "-01T00:00:00Z").toLocaleDateString("en-US", {
    month: "short", year: "numeric", timeZone: "UTC",
  })
);
const lastPayrollPeriod = payrollPeriod.length > 1
  ? `${payrollPeriod[0]} to ${payrollPeriod.at(-1)}`
  : payrollPeriod[0];
const huggingface = getHuggingFaceData();
// The signals data's own fetch date, not the site-wide last-updated date.
const dataFetchedAt = getLastFetchDate();
const fullDownloadMonths = (downloads.packages[0]?.data ?? [])
  .map((row) => row.month)
  .filter((month) => downloads.packages.every((pkg) => pkg.data.some((row) => row.month === month)));
const downloadMonth = fullDownloadMonths.at(-1);
const monthLabel = (month?: string) => month
  ? new Date(month + "-01T12:00:00Z").toLocaleDateString("en-US", {
      month: "long", year: "numeric", timeZone: "UTC",
    })
  : "not available";
// Match build_community_lookups in calculate_metrics.py. The final
// bucket may be partial, and the capture date can be a later month.
function activityPeriod(series: { month: string }[][]) {
  const periods = [...new Set(series.flatMap((rows) =>
    rows.length ? [rows.at(-2)?.month ?? rows[0].month] : []
  ))].sort();
  return periods.map(monthLabel).join(", ") || "unavailable";
}
const github = getGitHubActivity();
const stackOverflow = getStackOverflowActivity();
const issuePeriod = activityPeriod(github.repos.map((repo) => repo.monthlyIssues));
const questionPeriod = activityPeriod(stackOverflow.tags.map((tag) => tag.monthlyQuestions));

export default function SignalsPage() {
  const [sortField, setSortField] = useState("rollingAvg3mGrowth");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  return (
    <div className="space-y-8">
      {/* Hero: AAI number + trend + industries to watch */}
      <SignalHero metrics={metrics} dataFetchedAt={dataFetchedAt} />
      <GrowthSnapshot />
      <section aria-label="Data coverage" className="border-y border-divider py-3 text-sm text-[var(--muted)]">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="font-semibold text-heading">Tool downloads</dt><dd>Through {monthLabel(downloadMonth)}</dd></div>
          <div><dt className="font-semibold text-heading">U.S. jobs</dt><dd>Latest figures · {lastPayrollPeriod}</dd></div>
        </dl>
        <p className="mt-2">One tool can download automatically many times. These figures can’t tell us whether AI caused a change in jobs.</p>
      </section>


      {/* Jump link → productivity-paths */}
      <a
        href="#productivity-paths"
        className="group flex items-center gap-2 text-lg font-semibold text-[var(--accent)] hover:text-accent transition-colors -mt-2"
      >
        How companies use the time AI saves
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
          aria-hidden="true"
        >
          <path d="M4 9h10m0 0l-4-4m4 4l-4 4" />
        </svg>
      </a>

      {/* How AI Automation Works - interactive explainer */}
      <AutomationExplainer metrics={metrics} />

      {/* Section: Industry Cards */}
      <section>
        <div className="mb-6">
          <h2 className="text-4xl sm:text-title-sm font-bold tracking-tight text-[var(--foreground)]">
            Compare industries
          </h2>
          <p className="text-lg text-[var(--muted)] mt-2 max-w-2xl">
            The cards include general AI tools tagged to each industry. Select a card to see monthly downloads for industry tools alone, alongside job counts.
          </p>
        </div>
        <IndustryGrid
          metrics={metrics}
          taxonomy={taxonomy}
          downloads={downloads}
          bls={bls}
          huggingface={huggingface}
        />
      </section>

      {/* Section: Full Package Table */}
      <section>
        <div className="mb-6">
          <h2 className="text-4xl sm:text-title-sm font-bold tracking-tight text-[var(--foreground)]">
            Which tools are growing fastest?
          </h2>
          <p className="text-lg text-[var(--muted)] mt-2 max-w-2xl">
            Select a column to sort.
            </p>
            <details className="mt-2 text-sm text-[var(--muted)]">
              <summary className="cursor-pointer text-[var(--accent-text)]">Which months are included?</summary>
              <p>We compare full months and leave out Continuedev because some days are missing.</p>
              <p>GitHub issues cover {issuePeriod} (snapshot from {monthLabel(github.fetchedAt.slice(0, 7))}).</p>
              <p>Stack Overflow questions cover {questionPeriod} (snapshot from {monthLabel(stackOverflow.fetchedAt.slice(0, 7))}).</p>
              <p>Hugging Face reports downloads over the 30 days before {huggingface.fetchedAt.slice(0, 10)}.</p>
            </details>
        </div>
        <PackageTable
          packages={metrics.packages}
          taxonomy={taxonomy}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={(field) => {
            if (field === sortField) {
              setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
            } else {
              setSortField(field);
              setSortDirection("desc");
            }
          }}
        />
      </section>

      {/* What happens when workers get more productive - 3-path framework */}
      <ProductivityPaths />

      {/* Anthropic: Theoretical vs Observed AI Coverage */}
      <section className="border border-card rounded-xl p-6 sm:p-8 bg-white/50">
        <div className="mb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent-light)] px-2.5 py-1 rounded-full">
            Tier 1 &middot; Anthropic Research
          </span>
        </div>
        <h3 className="text-heading-sm sm:text-heading font-bold text-[var(--foreground)] leading-tight mb-2">
          How much work do people already use AI for?
        </h3>
        <p className="text-md text-[var(--muted)] leading-relaxed mb-6 max-w-2xl">
          Blue shows the tasks researchers estimate AI could handle. Red shows where Anthropic saw people use Claude.{" "}
          <a href="/demand-elasticity" className="text-[var(--accent)] hover:underline">
              See how lower costs could create more work
            </a>
        </p>
        <div className="flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/anthropic-ai-coverage-radar.png"
            alt="Radar chart showing theoretical AI capability (blue) vs observed AI coverage (red) across 22 occupational categories. Computer & math shows the widest gap with ~94% theoretical vs ~33% observed."
            className="w-full max-w-[600px] rounded-lg"
          />
        </div>
        <p className="text-sm text-[var(--muted)] mt-4 text-center">
          Source:{" "}
          <a
            href="https://www.anthropic.com/research/labor-market-impacts"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)] transition-colors"
          >
            Massenkoff &amp; McCrory (2026)
          </a>
          , &ldquo;Labor market impacts of AI: A new measure and early evidence&rdquo;
        </p>
      </section>

      {/* Methodology */}
      <MethodologyNote />
    </div>
  );
}
