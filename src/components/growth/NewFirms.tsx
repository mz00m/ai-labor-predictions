"use client";

import { useState } from "react";
import { filingMonths, firmIndustries, firmSources, firmYear, firmYears } from "@/lib/new-firms";
import FormationPulse from "./FormationPulse";
import s from "./NewFirms.module.css";

const number = new Intl.NumberFormat("en-US").format;

function change(previous: number, current: number) {
  if (previous === current) return "held steady";
  const pct = (100 * Math.abs(current - previous) / previous).toFixed(1);
  return (current > previous ? "rose " : "fell ") + pct + "%";
}

export default function NewFirms() {
  const [code, choose] = useState("US");
  const industry = firmIndustries.find(row => row.code === code) ?? firmIndustries[0];
  const { years, latest, prior, confirmed } = industry;
  const [firms, jobs] = years[years.length - 1];
  const maxima = [0, 1].map(i => Math.max(...years.map(row => row[i])));

  return (
    <section id="firms" className={s.section} aria-labelledby="firms-title">
      <h2 id="firms-title">Are more businesses starting and hiring?</h2>
      <FormationPulse />
      <h3 className={s.firmHistory}>How many jobs did new firms create?</h3>
      <label className={s.picker}>
        U.S. industry
        <select value={code} onChange={e => choose(e.target.value)}>
          {firmIndustries.map(item => <option key={item.code} value={item.code}>{item.label}</option>)}
        </select>
      </label>
      <p aria-live="polite">In the year ending March {firmYear}, <strong>{number(firms)} new employers</strong> created <strong>{number(jobs)} jobs</strong>{code === "US" ? " nationwide" : " in this industry"}.</p>
      <table className={s.chart}>
        <caption className="sr-only">New U.S. employer firms and jobs by year ending in March · {industry.label}</caption>
        <thead>
          <tr><th scope="col">Year</th><th scope="col">New firms</th><th scope="col">Jobs created</th></tr>
        </thead>
        <tbody>
          {years.map((row, i) => (
            <tr key={firmYears[i]}>
              <th scope="row">{firmYears[i]}</th>
              {row.map((count, j) => (
                <td key={j}>
                  {number(count)}
                  <div aria-hidden="true"><span style={{ width: count / maxima[j] * 100 + "%" }} /></div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.note}>Each column has its own scale. Each year ends in March.</p>
      <div className={s.forecast}>
        <h3>{filingMonths.latest} applications</h3>
        <p>The Census Bureau counted <strong>{number(latest[0])} applications</strong> for business tax IDs. It expects those filings to produce <strong>{number(latest[1])} new employers</strong> within a year.</p>
        <p className={s.note}>Compared with {filingMonths.prior}, applications {change(prior[0], latest[0])}. The forecast for new employers {change(prior[1], latest[1])}.</p>
      </div>
      <details>
        <summary>Why the dates differ · Census sources</summary>
        <p>Payroll records take time to confirm. The annual chart counts firms in their first year as employers. A new branch of an older firm doesn’t qualify. One firm can work in multiple industries.</p>
        <p>Monthly figures account for seasonal patterns. Census has confirmed first payrolls for applications through {filingMonths.actual}. Of {number(confirmed[0])} applications then, {number(confirmed[1])} led to a first payroll within a year.</p>
        <p>These totals cover businesses with and without AI. They can’t tell us how many jobs AI created.</p>
        <div className={s.links}>
          <a href={firmSources.firms}>U.S. firms (CSV)</a>
          <a href={firmSources.sectors}>Industries (CSV)</a>
          <a href={firmSources.definitions}>How Census counts jobs</a>
          <a href={firmSources.monthly}>Monthly data (CSV)</a>
          <a href={firmSources.reports}>Monthly reports</a>
        </div>
      </details>
    </section>
  );
}
