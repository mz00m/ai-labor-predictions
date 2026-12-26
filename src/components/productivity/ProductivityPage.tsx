"use client";

import ExplainerVisual from "@/components/explainer/ExplainerVisual";

import Link from "next/link";
import ResearchEvidence from "@/components/ResearchEvidence";
import ProductivityPredictions from "@/components/ProductivityPredictions";
import ProductivityPaths from "@/components/signals/ProductivityPaths";
import ShareSectionBar from "@/components/ShareSectionBar";
import { CHART_COUNT } from "@/lib/constants";

export default function ProductivityPage() {
  return (
    <div className="space-y-0">
      {/* ───── Header ───── */}
      <header className="mt-5 sm:mt-8">
        <h1 className="publication-title">When AI saves time, what happens to jobs?</h1>
        <p className="publication-deck">
          A company can do the same work with fewer people, serve more customers or start a new business.
        </p>
      </header>
      <ExplainerVisual
        title="Three choices for employers"
        caption="Select a choice to see an example and the research behind it."
        context={<p>A support team can answer more questions per hour with AI. Whether the team needs more staff depends on how many customers call.</p>}
      >
        <ProductivityPaths embedded />
      </ExplainerVisual>

      {/* ───── The Core Tension ───── */}
      <section className="mt-20">
        <div className="max-w-3xl">
          <SectionLabel number="02" title="How much more do U.S. workers produce per hour?" />
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl">
          <StatHighlight
            value="+2.4%"
            label="Compared with a year earlier"
            detail="U.S. output per hour in nonfarm businesses, Q3 2026"
            color="#5C61F6"
          />
          <StatHighlight
            value="+4.9%"
            label="Annual pace of growth"
            detail="If growth from Q2 to Q3 2026 continued for a full year"
            color="#22c55e"
          />
        </div>
        <p className="mt-3 text-xs text-[var(--muted)]">
          <a className="text-[var(--accent)] hover:underline" href="https://www.bls.gov/news.release/archives/prod2_12082026.htm">
            BLS revision, December 8, 2026
          </a>
        </p>

        {/* Attribution problem */}
        <div className="mt-8 max-w-3xl border border-card rounded-xl bg-white p-5 sm:p-6">
          <h3 className="text-2xl font-bold text-[var(--foreground)] mb-3">
            How much of that growth came from AI?
          </h3>
          <div className="space-y-3 text-base text-[var(--muted)] leading-relaxed">
            <p>
              We don’t know yet. Economist Chad Syverson found no clear link between how much an industry used AI and how much it contributed to faster U.S. productivity growth.
            </p>
          </div>
          <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
            A newer <a className="text-[var(--accent)] hover:underline" href="https://www.anthropic.com/research/economic-index-december-2026-report">Anthropic analysis</a> finds a different pattern. Through mid-2026, annual output per hour growth sped up 6 percentage points more in the quarter of U.S. industries most exposed to AI than in other industries, relative to their 2020–24 rates. The study uses Claude activity to estimate exposure and can’t tell how much of that gap AI caused.
          </p>
          <p className="text-xs text-[var(--muted)] mt-4">
            Syverson, C. (2026).{" "}
            <a
              href="https://agglomerations.eig.org/p/understanding-ai-and-productivity"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              Understanding AI and Productivity
            </a>
            . Economic Innovation Group.
          </p>
        </div>
      </section>

      {/* ───── Section 2: Research Evidence ───── */}
      <section className="mt-20">
        <div className="max-w-3xl mb-2">
          <SectionLabel number="03" title="What the research shows" />
          <p className="text-md text-[var(--muted)] leading-[1.75] mb-4">
            AI helped some workers finish faster. In other studies, checking its work took extra time.
          </p>
        </div>
        <ResearchEvidence />
      </section>

      {/* ───── Bridge: Micro vs Macro ───── */}
      <section className="mt-20">
        <div className="max-w-3xl">
          <div className="border border-card rounded-xl bg-white p-5 sm:p-6">
            <h3 className="text-2xl font-bold text-[var(--foreground)] mb-3">
              Why can time savings be hard to spot?
            </h3>
            <div className="space-y-3 text-base text-[var(--muted)] leading-relaxed">
              <ReasonRow
                number="1"
                title="Who uses AI?"
                text="A business can report using AI even if only one team uses it."
              />
              <ReasonRow
                number="2"
                title="Learning takes time"
                text="Teams need time to learn the tools and change how they work."
              />
              <ReasonRow
                number="3"
                title="Some gains show up later"
                text="Training takes hours today. It may pay off months later."
              />
              <figure id="software-bottlenecks" aria-labelledby="software-bottlenecks-title" className="border-t border-card pt-4 space-y-3">
                <figcaption id="software-bottlenecks-title" className="font-semibold text-[var(--foreground)]">Writing more code is not the same as shipping more software.</figcaption>
                <p className="text-sm">Twelve months after firms adopted AI agents. The bars count pull requests per worker-month.</p>
                {[{label:"Pull requests opened",value:35.7},{label:"Pull requests merged",value:26.0}].map(({label,value}) => (
                  <div key={label} className="space-y-1">
                    <div className="flex flex-wrap justify-between gap-1 text-sm"><span>{label}</span><strong className="tabular-nums text-[var(--foreground)]">+{value.toFixed(1)}%</strong></div>
                    <div aria-hidden="true" className="h-3 bg-[var(--foreground)]/10 rounded-sm overflow-hidden"><div className="h-full bg-[var(--accent)] rounded-sm" style={{width: value / 40 * 100 + "%"}} /></div>
                  </div>
                ))}
                <div className="border-t border-card pt-3 flex flex-wrap items-baseline gap-x-3 text-sm">
                  <strong className="text-xl tabular-nums text-[var(--foreground)]">+56.1%</strong><span>time from submission to merge (+1.99 days)</span>
                </div>
                <p className="text-sm">Across 655 firms, active engineering worker counts showed no detectable change after agent adoption (−2.6%; interval −15.6% to +10.5%). This is an activity proxy, not payroll. <a className="text-[var(--accent-text)] underline underline-offset-4" href="https://fion.ac/jellyfish.pdf">Chen &amp; Stratton, December 16 revision</a>.</p>
              </figure>
              <p className="text-sm"><a className="text-[var(--accent-text)] underline underline-offset-4" href="https://www.ecb.europa.eu/press/research-publications/resbull/2026/html/ecb.rb261209~c609eaa618.en.html">ECB survey</a>: 56% of workplace AI users in June reported doing more work, and 47% better quality. These are workers’ perceptions, not output measurements.</p>
              <p className="text-sm"><a className="text-[var(--accent-text)] underline underline-offset-4" href="https://static1.squarespace.com/static/5cfdf6cb8acf8600012f8920/t/6af348af6fdc7b633e95ee8c/1794328751696/Firm%2BData%2Bon%2BAI%2BOctober%2B2026.pdf">October 2026 executive survey revision</a>: across seven countries, 87% of responding firms estimated no past employment effect from AI; the average three-year expectation was +1.7% in sales volume per employee and −0.4% in employment. These are perceptions and forecasts, not observed productivity. The country mix differs from the earlier four-country survey.</p>
              <p className="text-sm"><a className="text-[var(--accent-text)] underline underline-offset-4" href="https://arxiv.org/abs/2612.32963">A study of 7,074 teams at one technology company</a> found larger estimated gains in commits and pull requests than in releases after voluntary AI coding-assistant adoption. The release estimate was uncertain at the usual 5% significance threshold. The study did not measure hires or worker learning.</p>
              <p className="text-sm"><a className="text-[var(--accent-text)] underline underline-offset-4" href="https://www.federalreserve.gov/econres/ifdp/files/ifdp1453.pdf#page=32">A December study of 3,109 public firms</a> finds higher sales-per-worker growth associated with AI exposure for decisions (+2.07 percentage points per standard deviation) and execution (+1.53 points) in 2023–25. The first estimate mostly reflects sales, the second slower staffing growth; the differences between channels are not statistically clear. Exposure is not adoption, and sales per worker is not output per hour.</p>
              <p className="text-sm"><a className="text-[var(--accent-text)] underline underline-offset-4" href="https://www.ons.gov.uk/economy/grossdomesticproductgdp/bulletins/gdpmonthlyestimateuk/october2026">The UK statistical office’s new index</a> finds output in three AI-related service industries grew 2.2% in August–October versus May–July 2026, compared with 0.4% for other services. The industries also produce non-AI services.</p>
              <p className="text-sm"><a className="text-[var(--accent-text)] underline underline-offset-4" href="https://apps.bea.gov/scb/issues/2026/11-november/1126-experimental-super-intelligence.htm">Experimental U.S. BEA statistics</a> allocate $141.1 billion (0.5% of GDP) in 2024 to production of AI-related goods and services, up 27.6% in nominal dollars from 2023. That value is already part of GDP, not extra GDP or a measure of AI-caused productivity.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ───── Section 3: What Economists Expect ───── */}
      <section className="mt-20">
        <div className="max-w-3xl mb-2">
          <SectionLabel number="04" title="What economists expect" />
        </div>
        <ProductivityPredictions />
      </section>

      {/* ───── Section 5: Demand Elasticity ───── */}
      <section className="mt-20">
        <div className="max-w-3xl">
          <SectionLabel number="05" title="What if lower prices attract more customers?" />
          <p className="text-md text-[var(--muted)] leading-[1.75] mb-6">
            A publisher might pay to translate more books if each translation costs less.
          </p>
          <Link
            href="/demand-elasticity"
            className="inline-flex items-center gap-1.5 text-base font-bold text-[var(--accent)] hover:underline"
          >
            Try a price cut
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 3L9.5 7L5 11" />
            </svg>
          </Link>
        </div>
      </section>

      {/* ───── Section 6: The Measurement Problem ───── */}
      <section className="mt-20">
        <div className="max-w-3xl">
          <SectionLabel number="06" title="Why gains can take years to show up" />
        </div>

        {/* J-Curve teaser card */}
        <div className="border border-card rounded-xl bg-white overflow-hidden">
          <div className="p-5 sm:p-6">
            <div className="flex items-start gap-4">
              {/* Mini J-Curve visual */}
              <div className="shrink-0 mt-1">
                <svg
                  width="56"
                  height="40"
                  viewBox="0 0 56 40"
                  fill="none"
                  className="text-[var(--accent)]"
                >
                  {/* Dashed "true" line */}
                  <path
                    d="M4 12 C12 14, 20 16, 28 15 C36 14, 44 10, 52 6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    opacity="0.4"
                  />
                  {/* Solid "measured" J-curve */}
                  <path
                    d="M4 12 C12 18, 20 28, 28 30 C36 32, 44 22, 52 8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  {/* Zero line */}
                  <line
                    x1="2"
                    y1="20"
                    x2="54"
                    y2="20"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    opacity="0.15"
                  />
                </svg>
              </div>

              <div className="flex-1">
                <h3 className="text-2xl font-bold text-[var(--foreground)] mb-2">
                  The productivity J-curve
                </h3>
                <p className="text-base text-[var(--muted)] leading-relaxed mb-3">
                  Workers may produce less while learning a new tool. If the training pays off, output per hour can rise later.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/j-curve"
                    className="inline-flex items-center gap-1.5 text-base font-bold text-[var(--accent)] hover:underline"
                  >
                    See how the J-curve works
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 3L9.5 7L5 11" />
                    </svg>
                  </Link>
                  <span className="text-xs text-[var(--muted)]">
                    Brynjolfsson, Rock &amp; Syverson (2021)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline strip */}
          <div className="border-t border-card bg-[var(--accent-light)] px-5 sm:px-6 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="font-bold text-[var(--accent)]">
                Time to faster growth
              </span>
              <span className="flex items-center gap-1.5 text-[var(--muted)]">
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: "#f59e0b" }}
                />
                Electricity · ~40 years
              </span>
              <span className="flex items-center gap-1.5 text-[var(--muted)]">
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: "#5C61F6" }}
                />
                Computers · ~25 years
              </span>
              <span className="flex items-center gap-1.5 text-[var(--muted)]">
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: "#ef4444" }}
                />
                AI · Unknown
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ───── Section 7: So What? ───── */}
      <section className="mt-20">
        <div className="max-w-3xl">
          <SectionLabel number="07" title="What to check next" />

          {/* Implication cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
            <ImplicationCard
              title="For workers"
              body="Time a task with and without AI. Include the minutes you spend fixing mistakes."
              color="#5C61F6"
            />
            <ImplicationCard
              title="For employers"
              body="Check how many orders the team finishes and how many customers ask for a fix."
              color="#22c55e"
            />
            <ImplicationCard
              title="For policymakers"
              body="Track hiring and pay for workers whose tasks are changing."
              color="#f59e0b"
            />
            <ImplicationCard
              title="For forecasters"
              body="Check whether employers use saved time to cut staff or take on more work."
              color="#ef4444"
            />
          </div>
        </div>
      </section>

      {/* ───── Share ───── */}
      <section className="mt-16">
        <ShareSectionBar
          url="https://jobsdata.ai/productivity"
          title="The Productivity Question"
          description="AI productivity research, economist forecasts, and what it means for jobs"
        />
      </section>

      {/* ───── Footer nav ───── */}
      <section className="mt-8 mb-8">
        <div className="border-t border-card pt-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)] mb-4">
            Continue exploring
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <NavCard
              href="/"
              label="Dashboard"
              description={`All ${CHART_COUNT} research charts with evidence tiers`}
            />
            <NavCard
              href="/j-curve"
              label="The J-Curve"
              description="Why measured productivity lags real impact"
            />
            <NavCard
              href="/signals"
              label="Signals"
              description="Leading indicators and firm responses"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

/* ── Utility Components ── */

function SectionLabel({ number, title }: { number: string; title: string }) {
  return (
    <div className="mb-4">
      <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] block mb-1">
        {number}
      </span>
      <h2 className="text-heading sm:text-heading-xl font-bold tracking-tight text-[var(--foreground)] leading-tight">
        {title}
      </h2>
    </div>
  );
}

function StatHighlight({
  value,
  label,
  detail,
  color,
}: {
  value: string;
  label: string;
  detail: string;
  color: string;
}) {
  return (
    <div
      className="rounded-xl border p-4 sm:p-5 text-center"
      style={{
        borderColor: `color-mix(in srgb, ${color} 19%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${color} 3%, transparent)`,
      }}
    >
      <p className="text-heading-2xl sm:text-[38px] font-black" style={{ color }}>
        {value}
      </p>
      <p className="text-base font-bold text-[var(--foreground)] mt-1">
        {label}
      </p>
      <p className="text-xs text-[var(--muted)] mt-0.5">{detail}</p>
    </div>
  );
}

function ReasonRow({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <div className="flex gap-3">
      <span className="text-sm font-bold text-[var(--accent)] mt-0.5 shrink-0 w-4 text-right">
        {number}
      </span>
      <div>
        <span className="text-base font-bold text-[var(--foreground)]">
          {title}
        </span>
        <span className="text-base text-[var(--muted)]"> &mdash; {text}</span>
      </div>
    </div>
  );
}

function ImplicationCard({
  title,
  body,
  color,
}: {
  title: string;
  body: string;
  color: string;
}) {
  return (
    <div
      className="rounded-lg px-4 py-3 border"
      style={{ borderColor: `color-mix(in srgb, ${color} 15%, transparent)` }}
    >
      <h4
        className="text-base font-bold mb-1"
        style={{ color }}
      >
        {title}
      </h4>
      <p className="text-sm text-[var(--muted)] leading-relaxed">{body}</p>
    </div>
  );
}

function NavCard({
  href,
  label,
  description,
}: {
  href: string;
  label: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-lg border border-card bg-white px-4 py-3 hover:border-black/[0.12] hover:shadow-sm transition-all no-underline"
    >
      <p className="text-base font-bold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
        {label}
      </p>
      <p className="text-xs text-[var(--muted)] mt-0.5">{description}</p>
    </Link>
  );
}
