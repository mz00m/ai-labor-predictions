"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  chartScenario, dimensions, displayRating, factors, type ChartOccupation, type DimensionKey,
} from "@/lib/occupation-profile";
import { occupationOutcomes } from "@/lib/occupation-activity";
import { WEIGHTS } from "@/lib/scoring-shared";
import rlFeasibilityData from "@/data/rl-feasibility-scores.json";
import KarpathyTreemap from "./KarpathyTreemap";
import DimensionPanel from "./DimensionPanel";
import ComparisonTable from "./ComparisonTable";
import MethodologySection from "./MethodologySection";
import NetRiskScale from "./NetRiskScale";
import FiveVariablesEssay from "./FiveVariablesEssay";

interface Props {
  records: ChartOccupation[];
  unrated: { slug: string; title: string }[];
}

export default function OccupationExposurePage({ records, unrated }: Props) {
  const [variety, setVariety] = useState(true);
  const [rl, setRl] = useState(false);
  const [activeDimension, setActiveDimension] = useState<DimensionKey>("netRisk100");
  const [slug, setSlug] = useState("");
  const [query, setQuery] = useState("");
  const scenario = rl || !variety;
  const chart = useMemo(() => chartScenario(records, variety, rl ? rlFeasibilityData.scores : undefined),
    [records, variety, rl]);
  const selected = chart.find(occ => occ.raw.slug === slug);
  const baseline = records.find(occ => occ.raw.slug === slug);
  const matches = query.trim() ? [...records.map(r => r.raw), ...unrated].filter(job =>
    job.title.toLowerCase().includes(query.trim().toLowerCase())
  ) : [];

  return (
    <>
      <article className="max-w-[740px] mx-auto mb-8">
        <header className="mb-5">
          <h1 className="publication-title">How could AI change your work?</h1>
          <p className="publication-deck">
            Compare {records.length} occupations using the same five-factor score as the{" "}
            <Link href="/map" className="underline text-[var(--accent-text)]">regional map</Link>.
            A higher score means more pressure to automate. It can’t tell you whether you’ll lose your job.
          </p>
        </header>
        <label className="block text-base font-semibold mb-2" htmlFor="occupation-query">Find your occupation</label>
        <input type="search" id="occupation-query" value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Try nurse, accountant or teacher" className="w-full rounded-lg text-base py-3 px-4 border border-card bg-[var(--background)]" />
        {query.trim() && (
          <ul className="max-h-64 overflow-y-auto divide-y divide-black/10 text-base">
            {matches.map(result => (
              <li key={result.slug}>
                <Link className="block py-3 text-[var(--accent-text)] hover:underline" href={`/occupation-exposure/${result.slug}`}>{result.title} →</Link>
              </li>
            ))}
            {!matches.length && <li className="py-3">No matching title. Try a shorter job name.</li>}
          </ul>
        )}
        <p className="mt-2 text-sm text-[var(--muted)]">
          {unrated.length} additional civilian profiles lack enough activity data for a score.
          They remain available in search.
        </p>
        <details className="mt-5 text-base">
          <summary className="cursor-pointer font-medium text-[var(--accent-text)]">What are the five factors?</summary>
          <ul className="mt-2 divide-y divide-black/10">
            {factors.map(key => {
              const dim = dimensions[key];
              return (
                <li key={key} className="py-3">
                  <p className="font-semibold">{dim.label} · {Math.round(WEIGHTS[key] * 100)}% weight</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">{dim.description}</p>
                  <p className="mt-1 text-sm">{dim.isPressure ? "Raises" : "Lowers"} the combined score.{" "}
                    <a className="underline text-[var(--accent-text)]" href={`#methodology-${dim.anchor}`}>See research</a>
                  </p>
                </li>
              );
            })}
          </ul>
        </details>
      </article>

      <section id="treemap" className="mb-12 bg-[#0a0a0f] -mx-6 sm:-mx-10 px-4 sm:px-6 py-6 rounded-xl scroll-mt-24">
        <div className="max-w-[1800px] mx-auto">
          <h2 className="text-lg text-white font-bold mb-1">Compare occupations</h2>
          <p className="text-white/80 text-sm mb-4">
            Larger boxes mean more jobs. Select a box to see the numbers, or choose one of the five factors to compare it across jobs.
          </p>
          <DimensionPanel activeDimension={activeDimension} onSelect={setActiveDimension}
            dimensionalityEnabled={variety} onToggleDimensionality={() => setVariety(v => !v)}
            rlFeasibilityEnabled={rl} onToggleRlFeasibility={() => setRl(v => !v)} />
          <KarpathyTreemap key={String(rl) + String(variety)} data={chart}
            activeDimension={activeDimension} onSelect={occ => setSlug(occ.raw.slug)} rlFeasibilityEnabled={rl} />

          <label htmlFor="chart-occupation" className="block mt-5 mb-2 text-sm text-white/85">Select an occupation to inspect</label>
          <select id="chart-occupation" className="w-full max-w-lg text-base p-3 rounded-lg text-white bg-[#242433]"
            value={selected ? slug : ""} onChange={e => setSlug(e.target.value)}>
            <option value="">Choose a job…</option>
            {chart.map(({raw}) => <option key={raw.slug} value={raw.slug}>{raw.title}</option>)}
          </select>
          {selected && baseline && (
            <div className="mt-4 bg-white/5 border border-white/10 rounded-lg p-4 sm:p-5 text-white" aria-live="polite">
              <div className="flex justify-between items-start gap-3">
                <h3 className="text-xl font-bold min-w-0 break-words">
                  <Link className="underline underline-offset-4" href={`/occupation-exposure/${slug}`}>{selected.raw.title}</Link>
                </h3>
                <button className="text-white/80 underline" onClick={() => setSlug("")}>Close</button>
              </div>
              <div className="mt-3 grid gap-6 md:grid-cols-2">
                <div>
                  <p className="text-lg font-semibold">
                    {scenario ? "Experimental score" : "Five-factor score"} · {displayRating(selected.scores.netRisk100, "netRisk100")}
                  </p>
                  <p className="mt-1 text-sm text-indigo-200">
                    {scenario && `Standard score ${baseline.scores.netRisk100}/100 · `}
                    Map category · {occupationOutcomes[baseline.archetype]}
                  </p>
                  <p className="mt-2 text-sm text-white/80">
                    {selected.raw.jobs?.toLocaleString("en-US")} U.S. jobs in 2025
                    {selected.raw.pay && ` · $${selected.raw.pay.toLocaleString("en-US")} median annual pay`}
                  </p>
                  {selected.coverage < 1 && <p className="text-sm mt-2 text-amber-100">
                    Activity data cover about {Math.round(selected.coverage * 100)}% of the jobs in this profile.
                  </p>}
                  <details className="mt-3 text-sm text-white/80">
                    <summary className="cursor-pointer">Gemini’s explanation of the standard exposure rating</summary>
                    <p className="mt-2">{selected.raw.exposure_rationale}</p>
                  </details>
                  <div className="mt-4 flex flex-wrap gap-4 text-indigo-200">
                    <Link href={`/occupation-exposure/${slug}`} className="underline">See the job profile →</Link>
                    <a href={selected.raw.url} className="underline">BLS Handbook</a>
                  </div>
                </div>
                <div className="space-y-3">
                  {factors.map(key => (
                    <div key={key}>
                      <p className="flex justify-between gap-2 text-sm">
                        <span>{key === "technicalExposure" && rl ? "RL feasibility" : dimensions[key].label}</span>
                        <span className="tabular-nums">{displayRating(selected.scores[key], key)}</span>
                      </p>
                      <div className="h-1.5 bg-white/10 mt-1 rounded-full overflow-hidden">
                        <div className={dimensions[key].isPressure ? "h-full bg-amber-300" : "h-full bg-teal-300"}
                          style={{ width: selected.scores[key] * 10 + "%" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <div className="mt-6"><NetRiskScale /></div>
        </div>
      </section>

      <article className="max-w-[740px] mx-auto">
        <section className="mb-12">
          <details>
            <summary className="cursor-pointer text-xl font-bold">Which jobs change rank the most?</summary>
            <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
              Compare rankings based on AI exposure alone with rankings on the standard five-factor score.
              These 20 occupations show the largest shifts. The chart experiments don’t change this table.
            </p>
            <ComparisonTable data={records} />
          </details>
        </section>
        <section id="five-variables" className="mb-12 scroll-mt-24">
          <FiveVariablesEssay />
        </section>
        <section id="methodology" className="mb-12 scroll-mt-24">
          <h2 className="text-3xl font-bold mb-3">Methodology</h2>
          <MethodologySection />
        </section>
        <nav className="flex flex-wrap gap-5 mb-4 text-[var(--accent-text)]">
          <Link href="/task-visualizer">Task visualizer</Link>
          <Link href="/task-visualizer/economy">Economy-wide view</Link>
          <Link href="/demand-elasticity">Demand elasticity</Link>
          <Link href="/predictions">All predictions</Link>
        </nav>
      </article>
    </>
  );
}
