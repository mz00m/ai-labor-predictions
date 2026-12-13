"use client";

import { useState } from "react";
import { monthLabel, pct, type DesignerForecast, type PayrollMonth } from "@/lib/creative-evidence";
import s from "./Creative.module.css";

const count = (n: number) => Math.abs(n).toLocaleString("en-US");
const change = (n: number) => n === 0 ? "the same number of" : count(n) + (n > 0 ? " more" : " fewer");
const fullDate = (date: string) => new Date(date + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

type PlotProps = {
  labels: string[];
  lines: { label: string; values: number[] }[];
  index: number;
  onChange: (index: number) => void;
  axis: string;
  ticks: number[];
  forecast?: boolean;
};

// Even spacing denotes monthly snapshots. A single native slider drives the
// cursor and readout with touch, mouse or arrow keys. The table follows it.
function Plot({ labels, lines, index, onChange, axis, ticks, forecast }: PlotProps) {
  const all = lines.flatMap(line => line.values);
  const step = Math.max(1, Math.ceil(Math.max(...all.map(Math.abs)) / 2));
  const x = (i: number) => 100 * i / (labels.length - 1);
  const y = (n: number) => 50 - 25 * n / step;
  return <>
    <div className={s.plot}>
      {[-2,-1,0,1,2].map(t => <span className={s.grid} key={t} style={{top:y(t*step)+"%"}} data-zero={t===0}>
        <span>{t<0?"−":t>0?"+":""}{Math.abs(t*step)}%</span>
      </span>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {lines.map(({label,values}, i) => (
          <polyline key={label} fill="none" stroke={i===0?"var(--design)":"var(--ads)"} strokeWidth="2.6"
            strokeDasharray={i===0?undefined:"6 3"} strokeLinejoin="round" vectorEffect="non-scaling-stroke"
            points={values.map((n,k) => x(k)+","+y(n)).join(" ")} />
        ))}
      </svg>
      <span className={s.cursor} style={{left:x(index)+"%"}} />
      {lines.map(({label,values},i) => values.map((v,k) => (k===index || forecast) &&
        <i key={label+k} data-active={k===index} style={{left:x(k)+"%",top:y(v)+"%",background:i===0?"var(--design)":"var(--ads)"}}/>))}
      {ticks.map(k=><span className={s.tick} key={k} style={{left:x(k)+"%"}}>{forecast?labels[k].slice(0,3):labels[k].slice(-4)}</span>)}
      <input type="range" min={0} max={labels.length-1} value={index} aria-label={axis} aria-valuetext={labels[index]} onChange={e=>onChange(Number(e.target.value))}/>
    </div>
    <div className={s.controls}>
      <button aria-label="Previous month" disabled={index===0} onClick={()=>onChange(index-1)}>←</button>
      <select value={index} aria-label={axis + " menu"} onChange={e=>onChange(Number(e.target.value))}>
        {labels.map((v,k) => <option key={v} value={k}>{v}</option>)}
      </select>
      <button aria-label="Next month" disabled={index===labels.length-1} onClick={()=>onChange(index+1)}>→</button>
    </div>
  </>;
}

export function DesignerChart({ points }: {points: DesignerForecast[]}) {
  const [index, select] = useState(points.length - 1);
  const point = points[index];
  return <figure>
    <figcaption>U.S. designer jobs in 2030 compared with 2025</figcaption>
    <p className={s.small}>Each dot shows what the same forecasting project predicted that month.</p>
    <div className={s.readout} aria-live="polite">
      <b>{pct(point.value)}</b><span>Forecast on {fullDate(point.date)}<br/>{point.forecasterCount} forecasters</span>
    </div>
    <Plot labels={points.map(p=>fullDate(p.date))} index={index} onChange={select} axis="Forecast date" forecast
      lines={[{label:"Designers",values:points.map(p=>p.value)}]} ticks={points.map((_,k)=>k).filter(k=>k%3===0||k===points.length-1)}/>
    <details>
      <summary>How uncertain is this forecast?</summary>
      <p>On {fullDate(point.date)}, the middle half of the predicted outcomes ran from {pct(point.lowerQuartile)} to {pct(point.upperQuartile)}. {point.lowerQuartile<0 && point.upperQuartile>0 && "That leaves room for jobs to grow or shrink."}</p>
      <p>Metaculus combines its users’ predictions. The table shows the last update in each month through {fullDate(points[points.length-1].date)}. The first estimate came from just two people.</p>
      <table>
        <caption>Expected change in jobs by 2030</caption>
        <thead><tr><th>Date</th><th>Median</th><th>Forecasters</th></tr></thead>
        <tbody>{points.map(p=><tr key={p.date}><th scope="row">{fullDate(p.date)}</th><td>{pct(p.value)}</td><td>{p.forecasterCount}</td></tr>)}</tbody>
      </table>
    </details>
  </figure>;
}

export function PayrollChart({ months }: { months: PayrollMonth[] }) {
  const [index, select] = useState(months.length - 1);
  const point = months[index];
  const ticks = months.flatMap((m,k)=>m.month.endsWith("-01") && months.length-k>3?[k]:[]);
  return <figure>
    <figcaption>Change in U.S. payroll jobs from a year earlier</figcaption>
    <div className={s.key} aria-live="polite">
      <div><b>Design services</b><strong>{pct(point.designPct)}</strong><span>{change(point.design-point.oldDesign)} jobs</span></div>
      <div><b>Advertising and PR</b><strong>{pct(point.adPct)}</strong><span>{change(point.advertising-point.oldAdvertising)} jobs</span></div>
    </div>
    <Plot labels={months.map(p=>monthLabel(p.month))} index={index} onChange={select} axis="Payroll month" ticks={ticks}
      lines={[{label:"Design services",values:months.map(p=>p.designPct)},{label:"Advertising and PR",values:months.map(p=>p.adPct)}]}/>
    <details>
      <summary>Monthly job counts and definitions</summary>
      <p>The Bureau of Labor Statistics counts everyone on company payrolls in specialized design services and in advertising, public relations and related services. That includes support staff. It excludes self-employed workers.</p>
      <p>We compare the same month in consecutive years because the figures include seasonal hiring. The latest two months may change as employers report more data.</p>
      <div className={s.tableWrap} tabIndex={0} role="region" aria-label="Monthly payroll jobs">
        <table>
          <caption>U.S. payroll jobs by industry</caption>
          <thead><tr><th>Month</th><th>Design</th><th>Ads and PR</th></tr></thead>
          <tbody>{[...months].reverse().map(m=><tr key={m.month}><th scope="row">{monthLabel(m.month,"short")}</th><td>{count(m.design)}</td><td>{count(m.advertising)}</td></tr>)}</tbody>
        </table>
      </div>
    </details>
  </figure>;
}
