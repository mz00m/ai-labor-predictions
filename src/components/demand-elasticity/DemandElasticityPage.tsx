"use client";

import { useState } from "react";
import Link from "next/link";
import ShareSectionBar from "@/components/ShareSectionBar";

const BASE_WORKERS = 100;
const BASE_OUTPUT = 100;
const SCENARIOS = [
  { label: "Same demand", demand: 1 },
  { label: "Twice the demand", demand: 2 },
  { label: "Triple the demand", demand: 3 },
];

const format = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

export default function DemandElasticityPage() {
  const [productivity, setProductivity] = useState(2);
  const [demand, setDemand] = useState(1);
  const [usePrice, setUsePrice] = useState(false);
  const [priceCut, setPriceCut] = useState(25);
  const [elasticity, setElasticity] = useState(1);
  const demandMultiple = usePrice ? Math.pow(1 - priceCut / 100, -elasticity) : demand;
  const workers = BASE_WORKERS * demandMultiple / productivity;
  const workerLabel = format(workers);
  const result = workerLabel === "100" ? "Same labor needed" : workers > 100 ? "More labor needed" : "Less labor needed";
  const chartMax = Math.max(BASE_WORKERS, workers);
  const sliderClass = "mt-1 block h-8 w-full cursor-pointer accent-[var(--accent)]";
  const evidenceLink = "font-semibold text-[var(--accent)] underline decoration-[color-mix(in_srgb,var(--accent)_45%,transparent)] underline-offset-4";
  const heading = "mb-3 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl";
  const reading = "space-y-3 text-base leading-relaxed text-[var(--muted)]";

  return (
    <article className="publication-shell mx-auto max-w-[820px] px-0">
      <header className="mt-5 sm:mt-8">
        <h1 className="publication-title">When cheaper work creates more work</h1>
        <p className="publication-deck">If each worker can do twice as much, customers have to buy twice as much just to keep labor demand flat.</p>
      </header>

      <section id="lead-visual" aria-labelledby="demand-model-title" className="mt-5 scroll-mt-24 border-y border-card pb-5 pt-5 sm:mt-8 sm:pb-7 sm:pt-6">
        <h2 id="demand-model-title" className={heading}>How much more work would it take?</h2>
        <div className="grid gap-5 sm:grid-cols-[1.15fr_1fr] sm:gap-8">
          <div className="min-w-0 rounded-2xl bg-[var(--accent-light)] p-4 sm:p-5">
            <div aria-live="polite" aria-atomic="true">
              <p className="font-serif text-4xl font-semibold leading-none tracking-tight text-[var(--foreground)] tabular-nums sm:text-5xl">{workerLabel}</p>
              <p className="mt-1 text-sm font-semibold text-[var(--foreground)]">worker equivalents vs. 100 before</p>
              <p className="mt-1 text-sm text-[var(--muted)]">{result}</p>
            </div>
            <div aria-hidden="true" className="mt-5 space-y-3">
              <Comparison label="Before" value={BASE_WORKERS} max={chartMax} color="bg-[var(--muted)] opacity-50" />
              <Comparison label="In this scenario" value={workers} max={chartMax} color="bg-[var(--accent)]" />
            </div>
            <p className="mt-4 border-t border-card pt-3 text-sm leading-snug text-[var(--muted)]">
              Customers buy <strong className="text-[var(--foreground)]">{format(BASE_OUTPUT * demandMultiple)} units</strong> instead of 100. Each worker produces <strong className="text-[var(--foreground)]">{format(productivity)}× as much</strong>.
            </p>
          </div>
          <div className="min-w-0 space-y-3">
            <div>
              <label htmlFor="labor-productivity" className="flex justify-between gap-2 text-sm font-semibold">Output per worker <span className="tabular-nums">{format(productivity)}×</span></label>
              <input id="labor-productivity" className={sliderClass} type="range" min="1" max="4" step="0.1" value={productivity} aria-valuetext={`${format(productivity)} times original output per worker`} onChange={(e) => setProductivity(+e.target.value)} />
            </div>

            {!usePrice ? (
              <div>
                <label htmlFor="customer-demand" className="flex justify-between gap-2 text-sm font-semibold">Total work customers buy <span className="tabular-nums">{format(demand)}×</span></label>
                <input id="customer-demand" className={sliderClass} type="range" min="0.5" max="4" step="0.1" value={demand} aria-valuetext={`${format(demand)} times original demand`} onChange={(e) => setDemand(+e.target.value)} />
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Example demand scenarios">
                  {SCENARIOS.map(({ label, demand: choice }) => (
                    <button key={label} type="button" aria-pressed={demand === choice} onClick={() => setDemand(choice)} className={`min-h-[40px] rounded-full border px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${demand === choice ? "border-[var(--accent)] bg-[var(--accent-light)] text-[var(--foreground)]" : "border-card text-[var(--muted)] hover:border-[var(--accent)]"}`}>{label}</button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label htmlFor="customer-price" className="flex justify-between gap-2 text-sm font-semibold">Price cut for customers <span className="tabular-nums">{priceCut}%</span></label>
                  <input id="customer-price" className={sliderClass} type="range" min="0" max="60" step="1" value={priceCut} aria-valuetext={`${priceCut} percent price cut`} onChange={(e) => setPriceCut(+e.target.value)} />
                </div>
                <div>
                  <label htmlFor="price-elasticity" className="flex justify-between gap-2 text-sm font-semibold">Price elasticity <span className="tabular-nums">{format(elasticity)}</span></label>
                  <input id="price-elasticity" className={sliderClass} type="range" min="0" max="2.5" step="0.1" value={elasticity} onChange={(e) => setElasticity(+e.target.value)} />
                  <p className="text-sm text-[var(--muted)]">At 1.0, a 1% price drop raises demand by about 1%.</p>
                </div>
              </>
            )}

            <button className="min-h-[40px] text-left text-sm font-semibold text-[var(--accent)] underline underline-offset-4" type="button" aria-pressed={usePrice} onClick={() => setUsePrice(!usePrice)}>
              {usePrice ? "Set demand directly instead" : "Try a price cut instead"}
            </button>
          </div>
        </div>
        <p className="mt-4 text-sm text-[var(--muted)]">An illustration, not a jobs forecast. Worker equivalents assume unchanged hours per worker.</p>
      </section>

      <section className="mt-8 sm:mt-10">
        <h2 className={heading}>What has to happen in the real world?</h2>
        <div className={reading}>
          <p><strong className="text-[var(--foreground)]">Savings have to reach customers.</strong> A team can work faster without cutting its prices. Labor is only part of the cost, and a firm can keep the savings or spend them on higher quality. The model lets you change price separately for that reason.</p>
          <p><strong className="text-[var(--foreground)]">Customers have to want more.</strong> A lower price might make it worth translating a website into more languages. A company with a fixed number of payroll runs might simply finish them faster. <em>Demand elasticity</em> measures how much the quantity people buy changes when the price moves.</p>
          <p><strong className="text-[var(--foreground)]">People still have to do the extra work.</strong> More output doesn’t tell you which firms hire, which tasks remain human, what they pay, or whether displaced workers can fill the new roles. Watch output, hours and hiring separately, including who gets hired into entry-level roles.</p>
        </div>
      </section>

      <section className="mt-8 border-t border-card pt-6 sm:mt-10">
        <h2 className={heading}>What the evidence shows</h2>
        <div className={reading}>
          <p><a className={evidenceLink} href="https://www.nber.org/papers/w24235">James Bessen’s historical research</a> finds that employment in textiles, steel and autos initially grew as productivity rose and demand expanded, then fell as demand growth slowed. A <a className={evidenceLink} href="https://www.federalreserve.gov/pubs/feds/2008/200802/200802pap.pdf#page=5">Federal Reserve study</a> found that U.S. urban commercial banks added 43% more branches from 1988 to 2004 while average staffing per branch fell from about 20 to just over 13. That pattern alone doesn’t tell us what ATMs caused. Looking ahead, the <a className={evidenceLink} href="https://www.bls.gov/ooh/office-and-administrative-support/tellers.htm">BLS projects 13% fewer U.S. teller jobs from 2025 to 2035</a>. That projection covers a different period and population.</p>
          <p>In one company, <a className={evidenceLink} href="https://doi.org/10.1093/qje/qjae044">Brynjolfsson, Li and Raymond</a> found that AI-assisted support agents resolved 15% more issues per hour on average. That measures output per hour, not how many agents a company will hire.</p>
          <p><a className={evidenceLink} href="https://www.nber.org/papers/w25684">Acemoglu and Restrepo</a> distinguish expanding output from creating entirely new tasks for people. Both can support labor demand, but this calculator only shows the output channel.</p>
        </div>
        <details className="mt-5 border-y border-card py-3 text-sm leading-relaxed text-[var(--muted)]">
          <summary className="cursor-pointer font-semibold text-[var(--foreground)]">Model and assumptions</summary>
          <p className="mt-2">Worker equivalents = 100 × demand multiple ÷ productivity multiple. Price mode assumes constant price elasticity: demand multiple = (new price ÷ original price) raised to the negative elasticity. Both modes assume firms produce the quantity demanded at unchanged quality and hours per worker, with no capacity constraint. Actual headcount can change differently from hours. Neither the inputs nor the outputs are industry estimates.</p>
        </details>
      </section>

      <footer className="mt-7">
        <ShareSectionBar url="https://www.jobsdata.ai/demand-elasticity" title="When cheaper work creates more work" description="Try a simple model of how demand and productivity affect the amount of labor needed." />
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm">
          <Link className={evidenceLink} href="/productivity">Track productivity</Link>
          <Link className={evidenceLink} href="/predictions/early-career-employment-decline">Track early-career employment</Link>
          <Link className={evidenceLink} href="/signals#productivity-paths">See how companies respond</Link>
        </div>
      </footer>
    </article>
  );
}

function Comparison({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs font-semibold text-[var(--foreground)]">
        <span>{label}</span><span className="tabular-nums">{format(value)}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-[var(--foreground)]/10">
        <div className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300 ${color}`} style={{ width: `${100 * value / max}%` }} />
      </div>
    </div>
  );
}
