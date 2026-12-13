"use client";

import { useState } from "react";
import styles from "./watch.module.css";

type Observation = { period: string; preliminary: boolean; hires: number; layoffs: number; openings: number };
type Sector = { name: string; observations: Observation[] };
type Metric = "hires" | "layoffs";
const labels = { hires: "Hires", layoffs: "Layoffs and discharges" };
const month = (period: string, full = false) => new Intl.DateTimeFormat("en-US", {
  month: full ? "long" : "short", year: "numeric", timeZone: "UTC",
}).format(new Date(period + "-01T12:00:00Z"));
const percent = (rate: number) => rate.toFixed(1) + "%";

function Plot({ metric, series, baseline, sector, ceiling }: {
  metric: Metric; series: Observation[]; baseline?: Observation[]; sector: string; ceiling: number;
}) {
  const current = series[series.length - 1];
  const lastYear = series.find((o) => o.period === (Number(current.period.slice(0, 4)) - 1) + current.period.slice(4));
  const change = lastYear ? Math.round((current[metric] - lastYear[metric]) * 10) / 10 : null;
  const x = (i: number) => 36 + i * 328 / (series.length - 1);
  const y = (v: number) => 144 - v * 130 / ceiling;
  const points = (data: Observation[]) => data.map((d, i) => x(i).toFixed(2) + "," + y(d[metric]).toFixed(2)).join(" ");
  const ticks = [0, ceiling / 2, ceiling];
  const stroke = metric === "hires" ? "var(--hire)" : "var(--cut)";
  const delta = change === null ? null : change === 0 ? "Unchanged from a year earlier" :
    Math.abs(change).toFixed(1) + (Math.abs(change) === 1 ? " point " : " points ") + (change > 0 ? "above" : "below") + " a year earlier";
  return <figure className={styles.figure}>
    <h2>{labels[metric]}</h2>
    <div className={styles.readout}>
      <strong style={{ color: stroke }}>{percent(current[metric])}</strong>
      {delta && <span>{delta}</span>}
    </div>
    <svg viewBox="0 0 382 170" role="img" aria-label={labels[metric] + " rate for " + sector +
      " from " + month(series[0].period) + " to " + month(current.period) + ". Latest: " + percent(current[metric]) +
      (baseline ? "; national comparison: " + percent(baseline[baseline.length - 1][metric]) : "") + ". Exact values in the data table."}>
      {ticks.map((tick) => <g key={tick}>
        <line x1={36} x2={364} y1={y(tick)} y2={y(tick)} stroke="var(--publication-rule)" />
        <text x={29} y={y(tick) + 4} textAnchor="end">{tick}%</text>
      </g>)}
      {baseline && <polyline fill="none" stroke="var(--muted)" strokeDasharray="4 5" strokeWidth="1.6"
        strokeLinejoin="round" points={points(baseline)} />}
      <polyline fill="none" stroke={stroke} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" points={points(series)} />
      <circle cx={x(series.length - 1)} cy={y(current[metric])} r={4} fill="var(--background)" stroke={stroke} strokeWidth="2.5" />
      <text x={36} y={164}>{month(series[0].period)}</text>
      <text x={364} y={164} textAnchor="end">{month(current.period)}</text>
    </svg>
  </figure>;
}

export default function WatchChart({ sectors }: { sectors: Record<string, Sector> }) {
  const [selected, setSelected] = useState("national");
  const sector = sectors[selected];
  const recent = sector.observations.slice(-36);
  const latest = recent[recent.length - 1];
  const national = selected === "national" ? undefined : sectors.national.observations.slice(-36);
  const all = national ? [...recent, ...national] : recent;
  const ceiling = Math.max(2, Math.ceil(Math.max(...all.flatMap((o) => [o.hires, o.layoffs])) / 2) * 2);
  return <section aria-label="Compare hiring and layoff rates">
    <div className={styles.controls}>
      <label htmlFor="watch-sector">Compare by industry</label>
      <select id="watch-sector" value={selected} onChange={(event) => setSelected(event.target.value)}>
        {Object.entries(sectors).map(([key, value]) => <option key={key} value={key}>{value.name}</option>)}
      </select>
      {national && <span className={styles.baseline}><i aria-hidden="true" /> U.S. total nonfarm</span>}
    </div>
    <dl className={styles.phoneSnapshot} aria-label={"Latest month: " + month(latest.period, true)}>
      <div><dt>Hires</dt><dd>{percent(latest.hires)}</dd></div>
      <div><dt>Layoffs &amp; discharges</dt><dd>{percent(latest.layoffs)}</dd></div>
    </dl>
    <div className={styles.plots}>
      <Plot metric="hires" series={recent} baseline={national} sector={sector.name} ceiling={ceiling} />
      <Plot metric="layoffs" series={recent} baseline={national} sector={sector.name} ceiling={ceiling} />
    </div>
    <p className={styles.caption}>Each rate shows hires or layoffs per 100 jobs that month, adjusted for seasonal patterns.
      {latest.preliminary ? " Latest month is preliminary." : ""}</p>
    <details className={styles.details}>
      <summary>Monthly hiring, layoffs and job openings</summary>
      <p className={styles.caption}>The openings rate counts unfilled jobs as a share of all filled and open positions.</p>
      <div className={styles.tableWrap} role="region" aria-label="Scrollable monthly rates table" tabIndex={0}>
        <table>
          <caption>{sector.name} · seasonally adjusted rates</caption>
          <thead><tr><th scope="col">Month</th><th scope="col">Hires</th><th scope="col">Layoffs and discharges</th><th scope="col">Openings</th></tr></thead>
          <tbody>{[...sector.observations].reverse().map((d) => <tr key={d.period}>
            <th scope="row">{month(d.period)}{d.preliminary && <span> (preliminary)</span>}</th>
            <td>{percent(d.hires)}</td><td>{percent(d.layoffs)}</td><td>{percent(d.openings)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </details>
  </section>;
}
