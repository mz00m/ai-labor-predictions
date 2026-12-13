"use client";

import Link from "next/link";
import { useState } from "react";
import { adoptionLabel, benchmark, coverage, Metric, quarters, segments, series, source } from "./industry";
import styles from "./watch.module.css";
import s from "./industry.module.css";

const industries = Object.keys(series).filter(i => i !== benchmark);
const metrics: Metric[] = ["adoption", "hires", "layoffs"];
const labels = { adoption: "Firms using AI", hires: "Hires", layoffs: "Layoffs and discharges" };
const colors = { adoption: "var(--heading)", hires: "var(--hire)", layoffs: "var(--cut)" };
const pct = (n?: number, digits = 2) => n === undefined ? "No data" : n.toFixed(digits) + "%";
const x = (i: number) => 32 + i * 25;
const redesign = x(quarters.indexOf("2025 Q4") - .5);

function Panel({ industry, metric, index, select }: {
  industry: string; metric: Metric; index: number; select: (i: number) => void;
}) {
  const isAI = metric === "adoption";
  const ceiling = isAI ? 60 : 8;
  const y = (value: number) => 136 - value * 112 / ceiling;
  const active = series[industry].find(r => r.quarter === quarters[index]);
  const comparison = series[benchmark][index];
  const color = colors[metric];
  const base = isAI ? "All firms" : "Private sector";
  return <figure className={s.panel}>
    <h3>{labels[metric]}</h3>
    <div className={s.values}>
      <strong style={{ color }}>{pct(active?.[metric])}</strong>
      <span className={styles.baseline}><i aria-hidden="true" />{base} {pct(comparison[metric])}</span>
    </div>
    <svg viewBox="0 0 324 164" role="img" aria-label={`${labels[metric]} for ${isAI ? adoptionLabel(industry) : industry}, ${quarters[index]}. ${pct(active?.[metric])}. ${base} ${pct(comparison[metric])}. Full table below.`}>
      {[0, ceiling / 2, ceiling].map(tick => <g key={tick}>
        <line x1={32} x2={307} y1={y(tick)} y2={y(tick)} stroke="var(--publication-rule)" />
        <text x={27} y={y(tick) + 4} textAnchor="end">{tick}%</text>
      </g>)}
      {isAI && <g>
        <line x1={redesign} x2={redesign} y1={16} y2={136} stroke="var(--muted)" strokeDasharray="2 3" />
        <text x={redesign} y={11} textAnchor="middle">Question changed</text>
      </g>}
      <line x1={x(index)} x2={x(index)} y1={22} y2={136} stroke={color} strokeOpacity={.14} strokeWidth={12} />
      {[benchmark, industry].map(name => {
        const baseline = name === benchmark;
        const stroke = baseline ? "var(--muted)" : color;
        return segments(series[name], metric).map(run => <g key={name + run[0].index}>
          <polyline points={run.map(p => x(p.index) + "," + y(p.value)).join(" ")}
            fill="none" stroke={stroke} strokeDasharray={baseline ? "4 4" : undefined}
            strokeWidth={baseline ? 1.6 : 2.5} strokeLinejoin="round" />
          {run.map(p => (!baseline || index === p.index) && <circle key={p.index}
            cx={x(p.index)} cy={y(p.value)} r={index === p.index ? 4 : 1.6}
            stroke={stroke} strokeWidth={index === p.index ? 2.3 : 1}
            fill={index === p.index ? "var(--background)" : stroke} />)}
        </g>);
      })}
      {[0, 4, 7, 11].map(i => <text key={i} x={x(i)} y={155}
        textAnchor={i === 0 ? "start" : i === 11 ? "end" : "middle"}>{quarters[i]}</text>)}
      {quarters.map((q, i) => <rect key={q} x={x(i) - 12.5} width={25} y={15} height={129}
        fill="transparent" cursor="pointer" onClick={() => select(i)}><title>{q + " · " + pct(series[industry].find(r => r.quarter === q)?.[metric])}</title></rect>)}
    </svg>
  </figure>;
}

export default function IndustryAI() {
  const [industry, setIndustry] = useState("Information");
  const [index, select] = useState(quarters.length - 1);
  const adoption = adoptionLabel(industry);
  return <section id="industry-ai" className={s.section} aria-labelledby="industry-ai-heading">
    <h2 id="industry-ai-heading">AI use, hiring and layoffs by industry</h2>
    <p>Choose an industry to compare AI use, hiring and layoffs. The dashed lines show U.S. averages.</p>
    <div className={styles.controls}>
      <label htmlFor="ai-industry">Industry</label>
      <select id="ai-industry" value={industry} onChange={e => setIndustry(e.target.value)}>
        {industries.map(name => <option key={name}>{name}</option>)}
      </select>
      <label htmlFor="ai-quarter">Quarter</label>
      <select id="ai-quarter" value={index} onChange={e => select(Number(e.target.value))}>
        {quarters.map((q, i) => <option value={i} key={q}>{q}</option>)}
      </select>
    </div>
    <div className={s.guide}>
      <strong>{quarters[index]} · {industry}</strong>
      <span>AI use in {quarters[index] < "2025 Q4" ? "producing goods or services" : "any business function"}</span>
      {coverage(quarters[index]) && <span>AI survey · {coverage(quarters[index])}</span>}
      {industry !== adoption && <span>AI survey category · {adoption}</span>}
      {industry === "Mining and logging" && <span>Yale has data for seven quarters.</span>}
    </div>
    <div className={s.panels} aria-live="polite" aria-atomic="true">
      {metrics.map(metric => <Panel key={metric} {...{ industry, metric, index, select }} />)}
    </div>
    <p className={styles.caption}>AI use counts companies. Hiring and layoff rates count people per 100 jobs each month.</p>
    <p className={s.note}>The gap marks a change in the Census survey. Starting in November 2025, any use of AI counted. Before then, only production counted.</p>
    <p className={s.note}><Link href="/predictions/early-career-employment-decline#career-ladder">Compare junior and senior hiring</Link></p>
    <details className={styles.details}>
      <summary>Quarterly data and sources</summary>
      <p className={styles.caption}>Yale’s Budget Lab compared industry averages. The surveys can’t tell us if the same companies that used AI also changed their hiring.</p>
      <p className={styles.caption}>Census asked about AI use in the past two weeks. Yale excludes “don’t know” responses and counts each firm equally. The survey paused from September 22 to November 2, 2025.</p>
      <p className={styles.caption}>The hiring and layoff rates here cover private employers. We averaged three months of seasonally adjusted data per quarter. We updated July–September 2026 with revised figures from <a href={source.revision}>BLS tables 2 and 5</a>. Earlier figures come from Yale’s
        {" "}<a href={source.hires}>hiring</a> and <a href={source.layoffs}>layoff</a> data.</p>
      <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Quarterly industry data">
        <table>
          <caption>AI use by firms and monthly labor rates, averaged by quarter</caption>
          <thead><tr><th scope="col">Quarter</th><th scope="col">Industry</th>{metrics.map(m => <th key={m} scope="col">{labels[m]}</th>)}</tr></thead>
          <tbody>{[...quarters].reverse().map(q => [industry, benchmark].map(name => {
            const row = series[name].find(r => r.quarter === q);
            return <tr key={q + name}>
              <th scope="row">{q}</th><td>{name}{adoptionLabel(name) !== name && <div>AI · {adoptionLabel(name)}</div>}</td>
              {metrics.map(m => <td key={m}>{pct(row?.[m], 4)}{m === "adoption" && coverage(q) && <div>{coverage(q)}</div>}</td>)}
            </tr>;
          }))}</tbody>
        </table>
      </div>
    </details>
    <div className={s.links}>
      <a href="/predictions/labor-market-watch/industry-rates.csv" download>All industries and quarters (CSV)</a>
      <a href={source.study}>Yale Budget Lab · December 1, 2026 ↗</a>
    </div>
  </section>;
}
