"use client";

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
const communityDates = {
  github: getGitHubActivity().fetchedAt.slice(0, 7),
  stackOverflow: getStackOverflowActivity().fetchedAt.slice(0, 7),
  huggingFace: huggingface.fetchedAt.slice(0, 7),
};

export default function SignalsPage() {
  const [sortField, setSortField] = useState("rollingAvg3mGrowth");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  return (
    <div className="space-y-8">
      {/* Hero: AAI number + trend + industries to watch */}
      <SignalHero metrics={metrics} dataFetchedAt={dataFetchedAt} />
      <section aria-label="Data coverage" className="border-y border-divider py-3 text-sm text-[var(--muted)]">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="font-semibold text-heading">PyPI and npm downloads</dt><dd>Latest complete month: {monthLabel(downloadMonth)}</dd></div>
          <div><dt className="font-semibold text-heading">U.S. payroll employment</dt><dd>Latest observation: {lastPayrollPeriod}, depending on industry</dd></div>
        </dl>
        <p className="mt-2">Downloads can include automated installs. They do not count users, firms, adoption, or job losses. Payroll does not attribute changes to AI.</p>
      </section>


      {/* Jump link → productivity-paths */}
      <a
        href="#productivity-paths"
        className="group flex items-center gap-2 text-lg font-semibold text-[var(--accent)] hover:text-accent transition-colors -mt-2"
      >
        What happens when workers get more productive?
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
            Downloads and payroll by industry
          </h2>
          <p className="text-lg text-[var(--muted)] mt-2 max-w-2xl">
            Select an industry to compare package downloads and payroll employment. Downloads show activity, not how many businesses use a tool; payroll does not establish an AI effect.
          </p>
          <p className="text-base text-[var(--muted)] mt-2">
            Examples of possible firm responses:{" "}
            <a
              href="#productivity-paths"
              className="text-[var(--accent)] hover:underline"
            >
              <span className="font-semibold" style={{ color: "#F66B5C" }}>Reduce</span>
              {", "}
              <span className="font-semibold" style={{ color: "#16a34a" }}>Amplify</span>
              {", or "}
              <span className="font-semibold" style={{ color: "#5C61F6" }}>Expand</span>
            </a>
            .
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
            All Tracked Tools
          </h2>
          <p className="text-lg text-[var(--muted)] mt-2 max-w-2xl">
            Click column headers to sort. Package growth uses the most recent complete months.
            The historical Continuedev PyPI package is excluded from current comparisons because its daily series is incomplete.
            Community counts are displayed separately, not graded against package downloads. Snapshots: GitHub {monthLabel(communityDates.github)}, Stack Overflow {monthLabel(communityDates.stackOverflow)}, Hugging Face {monthLabel(communityDates.huggingFace)}.
          </p>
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
          Theoretical Capability vs. Observed Exposure
        </h3>
        <p className="text-md text-[var(--muted)] leading-relaxed mb-6 max-w-2xl">
          The gap between what AI <em>could</em> automate and what it <em>actually</em> handles
          today is enormous. Blue shows the share of tasks LLMs could theoretically perform;
          red shows measured usage from Claude API traffic. The discrepancy suggests we are
          still early in the diffusion phase, even in high-exposure categories like
          Office &amp; Admin and Computer &amp; Math. Importantly, high exposure does not
          automatically predict displacement. In sectors with{" "}
          <a href="/demand-elasticity" className="text-[var(--accent)] hover:underline">
            elastic demand
          </a>, high AI exposure may predict <em>expansion</em> &mdash; more hiring at
          higher wages &mdash; as productivity gains make previously unviable work
          economically feasible.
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
