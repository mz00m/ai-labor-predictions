"use client";

import { jobPath } from "@/lib/job-directory";
import { useState } from "react";
import Link from "next/link";
import { rankGrowth, type Measure } from "@/lib/job-trend-ranking";
import type { GrowthRow, trendSources } from "@/lib/job-trends";
import s from "./GrowingJobs.module.css";

const measures = {
  employeeChange: {
    label: "Job gains · 2022–25",
    context: "Estimated increase in U.S. employee jobs from May 2022 to May 2025.",
  },
  changeJobs: {
    label: "Projected gains · 2025–35",
    context: "How many more U.S. jobs the Bureau of Labor Statistics expects by 2035.",
  },
  changePct: {
    label: "Fastest growth · 2025–35",
    context: "Projected growth in U.S. jobs over ten years. Small occupations can grow quickly.",
  },
  openings: {
    label: "Yearly openings · 2025–35",
    context: "Projected U.S. openings per year, including replacements. Even shrinking fields need new hires.",
  },
};

const format = new Intl.NumberFormat("en-US");
type Field = { name: string; codes: string[] };

export default function GrowingJobs({ roles, fields, sources }: {
  roles: GrowthRow[];
  fields: Field[];
  sources: typeof trendSources;
}) {
  const [measure, setMeasure] = useState<Measure>("employeeChange");
  const [field, setField] = useState("");
  const [limit, setLimit] = useState(5);
  const codes = fields.find(f => f.name === field)?.codes;
  const ranked = rankGrowth(codes ? roles.filter(r => codes.includes(r.code)) : roles, measure);
  const shown = ranked.slice(0, limit);
  return <section className={s.section} id="growing" aria-labelledby="growing-title">
    <h2 id="growing-title">Which jobs are growing?</h2>
    <div className={s.filters}>
      <label>
        Compare
        <select value={measure} onChange={e => { setMeasure(e.target.value as Measure); setLimit(5); }}>
          {Object.entries(measures).map(([value, m]) => <option key={value} value={value}>{m.label}</option>)}
        </select>
      </label>
      <label>
        Field
        <select value={field} onChange={e => { setField(e.target.value); setLimit(5); }}>
          <option value="">All fields</option>
          {fields.map(f => <option key={f.name}>{f.name}</option>)}
        </select>
      </label>
    </div>
    <p role="status">{measures[measure].context}
      <span className="sr-only"> Showing {shown.length} of {ranked.length} results.</span>
    </p>
    {shown.length ? <ol aria-label={measures[measure].label}>
      {shown.map(({code, slug, title, amount}) => <li key={code}>
        <Link prefetch={false} href={jobPath({ slug, code }) + "#trends"}>
          <span>{title}</span>
          <strong>{measure === "openings" ? "" : "+"}{measure === "changePct"
            ? amount.toFixed(1) + "%" : format.format(amount)}</strong>
          <span className={s.bar} aria-hidden="true"><span style={{width: amount / ranked[0].amount * 100 + "%"}}/></span>
        </Link>
      </li>)}
    </ol> : <p>{measure === "openings" ? "No openings estimates here." : "No gains to show here."} Try another field.</p>}
    <div className={s.buttons}>
      {shown.length < ranked.length && <button type="button" onClick={() => setLimit(limit + 10)}>
        Show {Math.min(10, ranked.length - shown.length)} more
      </button>}
      {limit > 5 && <a href="#growing" onClick={() => setLimit(5)}>Back to top five</a>}
    </div>
    <details>
      <summary>Source and coverage</summary>
      <p>We compare {roles.length} U.S. occupations in the 2025–35 projections. The rankings omit missing estimates. The numbers include changes for all reasons.</p>
      <p>U.S. Bureau of Labor Statistics surveys exclude the self-employed. Changes in which employers respond can affect the estimates. The projections include self-employment.</p>
      <div className={s.links}>
        <a href={sources.survey2022}>2022 survey (ZIP)</a>
        <a href={sources.survey2025}>2025 survey (ZIP)</a>
        <a href={sources.table}>BLS projections</a>
      </div>
    </details>
    <nav className={s.links} aria-label="More U.S. growth data">
      <Link href="/growth#hiring">Who’s hiring?</Link>
      <Link href="/growth#firms">New businesses</Link>
    </nav>
  </section>;
}
