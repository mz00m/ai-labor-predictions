"use client";

import { useState } from "react";
import { comparisons, editions, checkJobs } from "@/lib/forecast-tracking";
import s from "./record.module.css";

const jobs = new Intl.NumberFormat("en-US").format;
const industries = comparisons.slice(1);
const correct = industries.filter(([, record]) => checkJobs(record).direction).length;

export default function History() {
  const [index, choose] = useState(0);
  const [sector, ...counts] = comparisons[index];
  return (
    <section id="history" className={s.section}>
      <h2>U.S. jobs by industry</h2>
      <p>The Bureau of Labor Statistics (BLS) correctly predicted whether jobs would grow or shrink in <strong>{correct} of {industries.length} industries</strong> from 2014 to 2024.</p>
      <label htmlFor="industry" className={s.label}>Choose an industry</label>
      <select id="industry" className={s.select} value={index} onChange={e => choose(Number(e.target.value))}>
        {comparisons.map(([name], i) => <option key={name} value={i}>{name}</option>)}
      </select>
      <div className={s.charts} aria-live="polite">
        {editions.map((edition, i) => {
          const { base, forecast, actual, difference, percentOff, direction } = checkJobs(counts[i]);
          const max = Math.max(base, forecast, actual);
          const trend = direction ? "" : actual > base
            ? "BLS expected a decline. Jobs grew."
            : "BLS expected growth. Jobs fell.";
          return <figure key={edition.target} aria-label={sector + " in " + edition.target}>
            <figcaption>{edition.baseYear}–{edition.target}</figcaption>
            <p className={s.answer}>{jobs(Math.abs(difference))} {difference > 0 ? "more" : "fewer"} jobs than forecast</p>
            {[
              { label: "Jobs in " + edition.baseYear, count: base, color: "#aab2c6" },
              { label: "Forecast for " + edition.target, count: forecast, color: "var(--accent)" },
              { label: "Actual jobs in " + edition.target, count: actual, color: "var(--heading)" },
            ].map(({ label, count, color }) =>
              <div className={s.row} key={label}>
                <span>{label}</span><b>{jobs(count)}</b>
                <div aria-hidden="true"><span style={{ background: color, width: count / max * 100 + "%" }} /></div>
              </div>)}
            <p className={s.error}>The forecast was {percentOff.toFixed(1)}% too {difference > 0 ? "low" : "high"}. {trend}</p>
            <div className={s.links}>
              <a href={edition.published}>Forecast · {edition.issued}</a>
              <a href={edition.evaluation}>BLS review · {edition.reviewed}</a>
            </div>
          </figure>;
        })}
      </div>
      <details>
        <summary>How we checked the forecasts</summary>
        <p>These are annual U.S. wage and salary jobs outside farming. The two periods overlap. Each chart starts at zero and uses its own scale.</p>
        <p>We used the starting counts from table 2 of the 2015 release and table 3 of the 2013 release. BLS paired forecasts and actual jobs in tables 1 and 2 of each review, rounded to the nearest thousand.</p>
        <p>To find the percentage error, we divide the difference in jobs by the actual count. Many things changed in these years. These figures can’t tell us how much AI mattered.</p>
      </details>
    </section>
  );
}
