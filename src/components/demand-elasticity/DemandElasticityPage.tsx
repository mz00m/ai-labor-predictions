"use client";

import { useState } from "react";
import Link from "next/link";
import ShareSectionBar from "@/components/ShareSectionBar";

const SCENARIOS = [
  { elasticity: 0.2, label: "Barely changes" },
  { elasticity: 1, label: "Somewhat responsive" },
  { elasticity: 2, label: "Very responsive" },
];
const format = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const rounding = (n: number) => Math.round(n * 10) / 10;

export default function DemandElasticityPage() {
  const [priceCut, setPriceCut] = useState(25);
  const [elasticity, setElasticity] = useState(1);
  const [productivity, setProductivity] = useState(2);
  const price = 100 - priceCut;
  const quantity = 100 * Math.pow(price / 100, -elasticity);
  const workers = quantity / productivity;
  const sliderClass = "mt-1 block h-8 w-full cursor-pointer accent-[var(--accent)]";
  const evidenceLink = "font-semibold text-[var(--accent)] underline underline-offset-4";
  const heading = "mb-3 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl";
  const reading = "space-y-3 text-base leading-relaxed text-[var(--muted)]";

  return (
    <article className="mx-auto max-w-[820px]">
      <header className="mt-5 sm:mt-8">
        <h1 className="publication-title">If it gets cheaper, will you buy more?</h1>
        <p className="publication-deck">You probably won’t buy twice as much toothpaste at half the price. But if translation gets cheaper, you might publish in more languages. Economists call the difference demand elasticity.</p>
      </header>

      <section id="lead-visual" aria-labelledby="demand-model-title" className="mt-5 scroll-mt-24 border-y border-card py-5 sm:mt-8 sm:py-6">
        <h2 id="demand-model-title" className={heading}>Try a price cut</h2>
        <div className="grid gap-5 sm:grid-cols-[1.1fr_1fr] sm:gap-8">
          <div className="min-w-0 rounded-2xl bg-[var(--accent-light)] p-4 sm:p-5">
            <div aria-live="polite" aria-atomic="true">
              <p className="font-serif text-4xl font-semibold leading-none tracking-tight text-[var(--foreground)] tabular-nums sm:text-5xl">{priceCut === 0 || rounding(quantity) === 100 ? "No change" : format(quantity - 100) + "% more"}</p>
              <p className="mt-1 text-sm font-semibold text-[var(--foreground)]">{rounding(quantity) === 100 ? "in units customers buy" : "units customers buy"}</p>
            </div>
            <div className="mt-5 space-y-3">
              <Comparison label="At $100" value={100} max={quantity} color="bg-[var(--muted)] opacity-50" />
              <Comparison label={priceCut ? "At $" + price : "At $100 (unchanged)"} value={quantity} max={quantity} color="bg-[var(--accent)]" />
            </div>
          </div>
          <div className="min-w-0 space-y-3">
            <div>
              <label htmlFor="customer-price" className="flex justify-between gap-2 text-sm font-semibold">Price cut <span className="tabular-nums">{priceCut}%</span></label>
              <input id="customer-price" className={sliderClass} type="range" min="0" max="60" step="1" value={priceCut} aria-valuetext={priceCut + " percent price cut, from 100 dollars to " + price + " dollars"} onChange={(e) => setPriceCut(+e.target.value)} />
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">How much do customers respond?</legend>
              <div className="flex flex-wrap gap-2">
                {SCENARIOS.map(({ label, elasticity: choice }) => (
                  <button key={label} type="button" aria-pressed={elasticity === choice} onClick={() => setElasticity(choice)} className={`min-h-[44px] rounded-full border px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${elasticity === choice ? "border-[var(--accent)] bg-[var(--accent-light)] text-[var(--foreground)]" : "border-card text-[var(--muted)] hover:border-[var(--accent)]"}`}>{label}</button>
                ))}
              </div>
            </fieldset>
            <details className="text-sm text-[var(--muted)]">
              <summary className="cursor-pointer font-semibold text-[var(--accent)]">Set the elasticity yourself</summary>
              <label htmlFor="price-elasticity" className="mt-2 flex justify-between gap-2 font-semibold">Price elasticity <span className="tabular-nums">{format(elasticity)}</span></label>
              <input id="price-elasticity" className={sliderClass} type="range" min="0" max="2.5" step="0.1" value={elasticity} onChange={(e) => setElasticity(+e.target.value)} />
              <p>At 1.0, a 1% price cut raises quantity by about 1%.</p>
            </details>
          </div>
        </div>
        <p className="mt-4 text-sm text-[var(--muted)]">One hypothetical product, not an estimate for a real market.</p>
      </section>

      <section className="mt-8 sm:mt-10">
        <h2 className={heading}>What does that mean for jobs?</h2>
        <div className={reading}>
          <p>Faster work doesn’t always mean lower prices. If prices do fall, the jobs question is whether customers buy enough extra to offset the smaller amount of labor needed per unit.</p>
          <div className="grid gap-3 border-y border-card py-4 sm:grid-cols-2 sm:gap-8">
            <div>
              <label htmlFor="labor-productivity" className="flex justify-between gap-2 text-sm font-semibold text-[var(--foreground)]">Output per worker <span className="tabular-nums">{format(productivity)}×</span></label>
              <input id="labor-productivity" className={sliderClass} type="range" min="1" max="4" step="0.1" value={productivity} aria-valuetext={format(productivity) + " times original output per worker"} onChange={(e) => setProductivity(+e.target.value)} />
            </div>
            <p aria-live="polite" aria-atomic="true" className="text-sm"><strong className="text-xl tabular-nums text-[var(--foreground)]">{format(workers)} vs. 100</strong><br />worker equivalents in your scenario</p>
          </div>
          <p className="text-sm">At twice the output per worker, demand would have to double to keep total labor unchanged. Even if it does, that doesn’t tell you who gets hired, what they’re paid, or whether the work is in the same place.</p>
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
          <p className="mt-2">The model multiplies the original 100 units by (new price ÷ original price) raised to the negative elasticity. It holds quality and other influences on demand constant. Worker equivalents divide the new quantity by the productivity multiplier, assuming unchanged hours per worker and enough capacity to fill demand. That is labor needed in the scenario, not a forecast of hiring or layoffs.</p>
        </details>
      </section>

      <footer className="mt-7">
        <ShareSectionBar url="https://www.jobsdata.ai/demand-elasticity" title="If it gets cheaper, will you buy more?" description="Try a price cut to see how demand responds and what that means for the amount of labor needed." />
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
        <span>{label}</span><span className="tabular-nums">{format(value)} units</span>
      </div>
      <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-[var(--foreground)]/10">
        <div className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300 ${color}`} style={{ width: `${100 * value / max}%` }} />
      </div>
    </div>
  );
}
