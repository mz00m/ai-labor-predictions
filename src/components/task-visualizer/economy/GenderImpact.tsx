"use client";

import { useState } from "react";
import Link from "next/link";
import { INCOME_TIER_META, SOC_TO_JOB_IDS } from "@/data/economy-occupations";
import { composition, summarizeComposition } from "@/lib/workforce-composition";

const total = summarizeComposition(composition);
const tiers = (["low", "middle", "high"] as const).map(tier => ({
  ...INCOME_TIER_META[tier],
  ...summarizeComposition(composition.filter(group => group.incomeTier === tier)),
}));
const millions = (thousands: number) => (thousands / 1000).toFixed(1) + "M";
const gap = (points: number) => (points > 0 ? "+" : "") + points.toFixed(1);

export default function GenderImpact() {
  const [majority, setMajority] = useState(false);
  const rows = majority
    ? composition.filter(g => g.womenPercent >= 55).sort((a, b) => b.score - a.score)
    : composition;
  return (
    <div className="text-md text-[var(--heading)] tabular-nums">
      <p className="max-w-2xl text-xl">
        Women made up <strong>{total.womenPercent.toFixed(1)}%</strong> of the {millions(total.people)} people employed in the U.S. in 2025.
        Their average 2030 cost score is {Math.abs(total.gap).toFixed(1)} points {total.gap >= 0 ? "higher" : "lower"} in our model because women and men work in different occupations.
      </p>
      <p className="my-3 max-w-2xl text-base text-slate-600">
        <a className="underline text-[var(--accent-text)]" href="https://www.bls.gov/cps/cpsaat11.htm">BLS household survey, Table 11</a>
        {" "}counts people ages 16 and up, including the self-employed. The 2025 average excludes October, when BLS collected no data.
        The workforce overview counts payroll jobs instead.
      </p>

      <h3 className="mt-6 text-lg font-semibold">Average 2030 cost score by occupation pay level</h3>
      <p className="mt-1 mb-3 max-w-2xl text-base text-slate-600">We weight the same group score by the estimated number of women or men in that group. Pay levels use the group’s median wage. The gap is women’s score minus men’s, before rounding.</p>
      <table className="w-full text-right text-base sm:text-md">
        <thead><tr className="border-b border-slate-300">
          <th className="text-left py-2" scope="col">Pay</th>
          <th scope="col">Women</th><th scope="col">Men</th><th scope="col">Gap</th>
        </tr></thead>
        <tbody>
          {[{ ...total, range: "All groups" }, ...tiers].map(row => (
            <tr key={row.range} className="border-b border-slate-200 first:font-bold">
              <th scope="row" className="py-2 text-left font-medium">{row.range}</th>
              <td>{row.womenScore.toFixed(1)}</td><td>{row.menScore.toFixed(1)}</td><td>{gap(row.gap)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-2">
        <h3 className="text-lg font-semibold">Who works in each occupation?</h3>
        <label className="inline-flex min-h-11 items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={majority} onChange={e => setMajority(e.target.checked)} />
          At least 55% women
        </label>
      </div>
      <p aria-live="polite" className="mb-3 text-base text-slate-600">{rows.length} groups by {majority ? "2030 cost score" : "share of women"}. Select a linked group for a sample job.</p>
      <ul className="divide-y divide-slate-200 border-y border-slate-300">
        {rows.map(row => {
          const job = SOC_TO_JOB_IDS[row.id]?.[0];
          return (
            <li key={row.id} className="grid items-center gap-2 py-3 sm:grid-cols-[1fr_1.6fr] sm:gap-5">
              <div>
                {job ? <Link href={`/task-visualizer?job=${job}`} className="font-semibold text-[var(--accent-text)] underline underline-offset-4">{row.shortTitle}</Link> : <strong>{row.shortTitle}</strong>}
                <p className="mt-1 text-sm text-slate-600">{INCOME_TIER_META[row.incomeTier].label} · 2030 score {row.score}/100</p>
              </div>
              <div>
                <div className="flex w-full h-2.5 bg-[#80c5be]" aria-hidden="true">
                  <div className="bg-[#494195]" style={{width: row.womenPercent + "%"}} />
                </div>
                <div className="mt-1 flex flex-wrap justify-between gap-x-2 text-base">
                  <span className="text-[#433782]">Women {row.womenPercent.toFixed(1)}% · {millions(row.women)}</span>
                  <span className="text-[#135950]">Men {(100 - row.womenPercent).toFixed(1)}% · {millions(row.men)}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 max-w-2xl text-base text-slate-600">
        We estimate counts from rounded BLS percentages. BLS reports sex in two categories. The group averages can’t tell us how any individual uses AI.
        {" "}For a separate study of workers’ options after losing a job, see <a href="https://www.nber.org/papers/w34705" className="underline">Manning and Aguirre (2026)</a>.
      </p>
    </div>
  );
}
