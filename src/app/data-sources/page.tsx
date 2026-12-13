import Link from "next/link";
import IndividualWorkSignals from "@/components/signals/IndividualWorkSignals";
import type { Metadata } from "next";
import { getAllPredictions } from "@/lib/data-loader";
import recurringData from "@/data/recurring-sources.json";

import packageCoverage from "@/data/signals/monthly_downloads.json";
import payrollCoverage from "@/data/signals/bls_employment.json";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Data Feeds — jobsdata.ai",
  description:
    "Check when JobsData last updated each source and when publishers release new numbers.",
};

interface RecurringSeries {
  id: string;
  name: string;
  publisher: string;
  tier: 1 | 2 | 3 | 4;
  cadence: string;
  cadenceLabel: string;
  releasePattern: string;
  url: string;
  targetGraphs: string[];
  topicLine: string;
  whatItMeasures: string;
  whyItMatters: string;
  lastIngested: { sourceId: string; date: string; value: string };
  nextExpected: string;
}

type RegistryData = { asOf: string; lastSweep: string; series: RecurringSeries[] };
const registry = recurringData as unknown as RegistryData;
const sharedDownloadMonth = (packageCoverage.packages[0]?.data ?? []).map((point) => point.month)
  .filter((month) => packageCoverage.packages.every((pkg) => pkg.data.some((point) => point.month === month))).sort().at(-1);
const payrollMonths = [...new Set(payrollCoverage.series.flatMap((series) => series.data.at(-1)?.month ?? []))].sort();

const currentSnapshots: Record<string, { date: string; value: string }> = {};
if (sharedDownloadMonth) {
  const coverage = { date: packageCoverage.fetchedAt.slice(0, 10), value: `All tools have download counts through ${sharedDownloadMonth}.` };
  currentSnapshots["signals-pypi-downloads"] = coverage;
  currentSnapshots["signals-npm-downloads"] = coverage;
}
if (payrollMonths.length) {
  currentSnapshots["signals-bls-ces-industry"] = {
    date: payrollCoverage.fetchedAt.slice(0, 10),
    value: `Latest month varies by industry, ${payrollMonths.join(" or ")}.`,
  };
}
const data = { ...registry, series: registry.series.map((item) => ({
  ...item, snapshot: currentSnapshots[item.id],
})) };
type DisplaySeries = (typeof data.series)[number];
function recordedDate(series: DisplaySeries) {
  return series.snapshot?.date ?? series.lastIngested.date;
}
const chartTitles = new Map(getAllPredictions().map(({ slug, title }) => [slug, title]));

const CADENCE_ORDER = [
  "biweekly",
  "monthly",
  "quarterly",
  "semiannual",
  "annual",
  "biennial",
  "continuous",
] as const;

const CADENCE_LABELS: Record<string, string> = {
  biweekly: "Every two weeks",
  monthly: "Monthly",
  quarterly: "Quarterly",
  semiannual: "Twice a year",
  annual: "Annual",
  biennial: "Every 2 years",
  continuous: "Ongoing",
};

const TIER_LABELS: Record<number, string> = {
  1: "Verified Data & Research",
  2: "Institutional Analysis",
  3: "Journalism & Commentary",
  4: "Informal & Social",
};

const TIER_COLORS: Record<number, string> = {
  1: "bg-indigo-100 text-indigo-800",
  2: "bg-emerald-100 text-emerald-800",
  3: "bg-amber-100 text-amber-800",
  4: "bg-slate-100 text-slate-700",
};

function daysAgo(iso: string): number {
  const then = new Date(iso).getTime();
  return Math.round((Date.now() - then) / 86_400_000);
}

function freshnessLabel(iso: string, cadence: string): { text: string; color: string; due: boolean } {
  const age = daysAgo(iso);
  const threshold: Record<string, number> = {
    biweekly: 30,
    monthly: 60,
    quarterly: 120,
    semiannual: 240,
    annual: 400,
    biennial: 800,
    continuous: 120,
  };
  const okBy = threshold[cadence] ?? 120;
  if (!Number.isFinite(age) || age < 0) return { text: "Date needs checking", color: "text-amber-700 bg-amber-50", due: true };
  if (age < okBy * 0.6) return { text: "Recent", color: "text-emerald-700 bg-emerald-50", due: false };
  if (age < okBy) return { text: "Check soon", color: "text-amber-700 bg-amber-50", due: false };
  return { text: "Check due", color: "text-red-700 bg-red-50", due: true };
}

function SeriesCard({ s }: { s: DisplaySeries }) {
  const date = recordedDate(s);
  const fresh = freshnessLabel(date, s.cadence);
  return (
    <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-4 [overflow-wrap:anywhere] hover:border-slate-300 sm:p-5">
      <div className="mb-2 flex flex-col items-start justify-between gap-2 sm:flex-row sm:gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span
              className={`inline-block text-2xs font-medium px-1.5 py-0.5 rounded ${TIER_COLORS[s.tier]}`}
            >
              {TIER_LABELS[s.tier]}
            </span>
            <span className="text-2xs text-slate-500 uppercase tracking-wide">
              {s.publisher}
            </span>
          </div>
          <h3 className="text-base font-semibold text-slate-900 leading-snug">{s.name}</h3>
        </div>
        <span
          className={`shrink-0 text-2xs font-medium px-2 py-0.5 rounded whitespace-nowrap ${fresh.color}`}
        >
          {fresh.text}
        </span>
      </div>

      <p className="text-sm text-slate-700 leading-relaxed mt-2">{s.topicLine}</p>

      <div className="mt-2 text-sm text-slate-600">
        {s.snapshot ? "Checked " : "Last release on file "}
        <time dateTime={date} className="font-medium text-slate-800">{date}</time>
      </div>
      <details className="mt-1 text-sm text-slate-600">
        <summary className="cursor-pointer py-2 font-medium text-indigo-700">What this source measures</summary>
        <div className="space-y-2">
          <p>{s.whatItMeasures}</p>
          <p>{s.whyItMatters}</p>
          <p>{s.snapshot?.value ?? s.lastIngested.value}</p>
          <p>{s.snapshot ? "We check weekly." : <>Next expected release · {s.nextExpected}</>}</p>
        </div>
      </details>

      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-2xs">
        {s.targetGraphs.length > 0 && <span className="text-slate-500">Related charts</span>}
        {s.targetGraphs.map((g) => (
          <Link
            key={g}
            href={`/predictions/${g}`}
            className="text-indigo-700 hover:underline"
          >
            {chartTitles.get(g) ?? g}
          </Link>
        ))}
        <a
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto text-slate-600 hover:text-slate-900 hover:underline"
        >
          Visit source →
        </a>
      </div>
    </div>
  );
}

export default function DataSourcesPage() {
  const grouped = new Map<string, DisplaySeries[]>();
  for (const c of CADENCE_ORDER) grouped.set(c, []);
  for (const s of data.series) {
    (grouped.get(s.cadence) ?? []).push(s);
  }

  const total = data.series.length;
  const due = data.series.filter((s) => freshnessLabel(recordedDate(s), s.cadence).due).length;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Hero */}
      <div className="border-b border-slate-200 pb-6">
        <h1 className="publication-title">Data sources and update dates</h1>
        <p className="publication-deck">
          We track {total} sources. <strong>{due} need a check for new data.</strong>
        </p>
        <p className="text-xs text-slate-500 mt-3">
          Last review · <span className="font-medium">{data.lastSweep}</span> ·{" "}
          <Link href="/research" className="underline hover:text-slate-900">
            Full research library
          </Link>{" "}
          ·{" "}
          <Link href="/methodology" className="underline hover:text-slate-900">
            Methodology
          </Link>
        </p>
      </div>

      <IndividualWorkSignals />

      <details className="text-sm text-slate-600">
        <summary className="cursor-pointer py-2 font-medium">When do we check for updates?</summary>
        <p>We compare the date on file with the publisher’s usual schedule. “Check due” means enough time has passed for another review.</p>
      </details>

      {/* Cadence sections */}
      {CADENCE_ORDER.map((c) => {
        const seriesInGroup = (grouped.get(c) ?? []).sort((a, b) => recordedDate(a).localeCompare(recordedDate(b)));
        if (seriesInGroup.length === 0) return null;
        return (
          <section key={c}>
            <div className="flex items-baseline justify-between mb-4 pb-2 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900">
                {CADENCE_LABELS[c]}
              </h2>
              <span className="text-xs text-slate-500">{seriesInGroup.length} series</span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {seriesInGroup.map((s) => (
                <SeriesCard key={s.id} s={s} />
              ))}
            </div>
          </section>
        );
      })}

      {/* Tier legend */}
      <div className="border-t border-slate-200 pt-6 text-xs text-slate-600">
        <p className="font-medium text-slate-700 mb-2">Evidence tiers</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[1, 2, 3, 4].map((t) => (
            <div key={t} className="flex items-center gap-2">
              <span
                className={`inline-block text-2xs font-medium px-1.5 py-0.5 rounded ${TIER_COLORS[t]}`}
              >
                Tier {t}
              </span>
              <span className="text-slate-600">{TIER_LABELS[t]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
