"use client";

import { useState } from "react";
import {
  hiringComparison, hiringFact, jobGainsFact, monthlyJobsFact, payrollComparison, rankedIndustries,
} from "@/lib/jobs-and-hiring";
import s from "./JobsAndHiring.module.css";

function Industries({ rows, title }: { rows: ReturnType<typeof rankedIndustries>; title: string }) {
  const [all, setAll] = useState(false);
  // Keep the zero line and scale fixed as the reader expands to see losses.
  const high = Math.max(0, ...rows.map(r => r.value));
  const low = Math.min(0, ...rows.map(r => r.value));
  const scale = 100 / (high - low || 1);
  const zero = -low * scale;
  return (
    <figure className={s.chart}>
      <figcaption aria-live="polite">{title}</figcaption>
      <dl>
        {(all ? rows : rows.slice(0, 3)).map(({ industry, value, display }) => (
          <div key={industry}>
            <dt>{industry}</dt>
            <dd>
              <span className={s.track} aria-hidden="true">
                <i style={{ left: zero + "%" }} />
                <span className={value < 0 ? s.loss : s.gain} style={{
                  left: (Math.min(0, value) - low) * scale + "%",
                  width: Math.abs(value) * scale + "%",
                }} />
              </span>
              <strong>{display}</strong>
            </dd>
          </div>
        ))}
      </dl>
      <button type="button" aria-expanded={all} onClick={() => setAll(!all)}>
        {all ? "Show top 3" : "Compare all " + rows.length + " industries"}
      </button>
    </figure>
  );
}

export function JobsChart() {
  const [annual, setAnnual] = useState(true);
  const fact = annual ? jobGainsFact : monthlyJobsFact;
  return (
    <section id="jobs" aria-labelledby="growth-jobs-title" className={s.section}>
      <h2 id="growth-jobs-title">Which industries added jobs?</h2>
      <p>In {payrollComparison.date}, the U.S. had <strong>{payrollComparison.change}</strong> a year earlier.
        The monthly change was {monthlyJobsFact.value} jobs.</p>
      <div className={s.switch} role="group" aria-label="Compare payroll jobs over time">
        <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>One year</button>
        <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>One month</button>
      </div>
      <Industries rows={rankedIndustries(annual ? "year" : "month")}
        title={"Net job change · " + fact.period} />
      <div className={s.links}>
        <a href={fact.url}>BLS payrolls · Table B-1</a>
        <details>
          <summary>How is job growth measured?</summary>
          <p>BLS compares nonfarm payroll jobs with the previous month or the same month a year earlier. It adjusts for seasonal patterns and may revise recent estimates.</p>
        </details>
      </div>
    </section>
  );
}

export function HiringChart() {
  const [rate, setRate] = useState(false);
  return (
    <section id="hiring" aria-labelledby="growth-hires-title" className={s.section}>
      <h2 id="growth-hires-title">Which industries hired the most workers?</h2>
      <p>U.S. employers made <strong>{hiringFact.value} hires</strong> in {hiringFact.period},
        compared with {hiringComparison.previousCount} in {hiringComparison.previous}.</p>
      <div className={s.switch} role="group" aria-label="Compare hiring">
        <button type="button" aria-pressed={!rate} onClick={() => setRate(false)}>Total hires</button>
        <button type="button" aria-pressed={rate} onClick={() => setRate(true)}>Per 100 jobs</button>
      </div>
      <Industries rows={rankedIndustries(rate ? "rate" : "hires")}
        title={rate ? "Hires per 100 jobs · " + hiringFact.period + " · U.S. " + hiringComparison.per100 :
          "Hires · " + hiringFact.period} />
      <div className={s.links}>
        <a href={hiringFact.url}>BLS hires · Table 2</a>
        <details>
          <summary>What counts as a hire?</summary>
          <p>Hires include new employees, replacements and rehires. The rate shows hires per 100 jobs so you can compare industries of different sizes.</p>
          <p>BLS surveys nonfarm employers, adjusts for seasonal patterns and may revise recent estimates.</p>
        </details>
      </div>
    </section>
  );
}

export default function JobsAndHiring() {
  return <><JobsChart /><HiringChart /></>;
}
