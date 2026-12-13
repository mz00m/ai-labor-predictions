"use client";

import { useState } from "react";
import { inMay2025Dollars } from "@/lib/job-prices";
import type { JobLine } from "@/lib/job-trends";
import s from "./JobTrends.module.css";

const number = new Intl.NumberFormat("en-US");
const dollars = (hourly: boolean) => new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: hourly ? 2 : 0,
});

function Pair({ title, earlier, latest, format }: {
  title: string;
  earlier: number | null;
  latest: number;
  format: Intl.NumberFormat;
}) {
  const max = Math.max(latest, earlier ?? 0);
  return (
    <figure>
      <figcaption>{title}</figcaption>
      {[earlier, latest].map((value, index) => (
        <div key={index} className={s.row}>
          <span>May {index === 0 ? 2022 : 2025}</span>
          <span className={s.track} aria-hidden="true">
            {value != null && <span style={{ width: (100 * value / max) + "%" }} />}
          </span>
          <strong>{value == null ? "Unavailable" : format.format(value)}</strong>
        </div>
      ))}
    </figure>
  );
}

export default function JobTrendsChart({ roles }: { roles: JobLine[] }) {
  const [code, setCode] = useState(roles[0].code);
  const role = roles.find(r => r.code === code) ?? roles[0];
  const [adjust, setAdjust] = useState(true);
  const canAdjust = role.wage2022 != null && role.wage2025 != null;
  const adjusted = adjust && canAdjust;
  return <>
    {roles.length > 1 && <label className={s.picker}>
      Pick a job in this group
      <select value={role.code} onChange={event => setCode(event.target.value)}>
        {roles.map(r => <option key={r.code} value={r.code}>{r.title}</option>)}
      </select>
    </label>}
    {canAdjust && <label className={s.inflation}>
      <input type="checkbox" checked={adjust} onChange={event => setAdjust(event.target.checked)} />
      Show both wages in May 2025 dollars
    </label>}
    <div aria-live="polite" aria-atomic="true">
      <h3>{role.title} <small>· BLS {role.code}</small></h3>
      {role.employees2025 != null ? <>
        <div className={s.pairs}>
          <Pair title="Employee jobs" earlier={role.employees2022} latest={role.employees2025} format={number} />
          {role.wage2025 != null && <Pair title={role.hourly ? "Median hourly pay" : "Median annual pay"} earlier={adjusted ? inMay2025Dollars(role.wage2022) : role.wage2022} latest={role.wage2025} format={dollars(role.hourly)} />}
        </div>
        <p className={s.foot}>
          U.S. employees only · {adjusted
            ? "JobsData adjusted 2022 pay for inflation using the U.S. Consumer Price Index."
            : canAdjust ? "Pay is in each year’s dollars." : "Comparable pay is unavailable for one or both years."}
          {" "}Each estimate combines three years of survey data. The bars can’t isolate AI’s effects.
        </p>
      </> : <p>BLS doesn’t publish comparable employee pay and job counts for this occupation.</p>}
      <p className={s.forecast}>
        <strong>2035 forecast</strong>{" · "}
        BLS expects {role.changePct === 0 ? "about as many jobs as in 2025" :
          <><b>{Math.abs(role.changePct).toFixed(1)}% {role.changePct > 0 ? "more" : "fewer"} jobs</b> than in 2025</>}.
        {" "}It projects {role.openings === 0 ? "fewer than 100" : "about " + number.format(role.openings)} openings a year, including replacements.
      </p>
      <details>
        <summary>How many jobs does that mean?</summary>
        <p>BLS projects {number.format(role.jobs2035)} jobs in 2035, compared with {number.format(role.jobs2025)} in 2025. Both counts include self-employment.</p>
      </details>
    </div>
  </>;
}
