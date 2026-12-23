import snapshot from "@/data/worker-flows.json";
import { destinations, flowSegments, flowShares } from "@/lib/job-finding";
import style from "./worker-flows.module.css";

const labels = { employed: "Found work", unemployed: "Still unemployed", notInLaborForce: "Left the labor force" };
const lines = {
  employed: { color: "#3d287f", dash: undefined },
  unemployed: { color: "#5b6370", dash: "5 4" },
  notInLaborForce: { color: "#9c452d", dash: "2 3" },
};
const month = (p: string) => new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
  .format(new Date(p + "-01T12:00:00Z"));
const number = (x: number | undefined) => x === undefined ? "Not available" : x.toFixed(1) + "%";
const endpoint = "/api/v1/labor-market-watch/job-finding";

export default function JobFinding() {
  const rows = snapshot.observations.slice(-36);
  const last = rows[rows.length - 1];
  const shares = flowShares(last);
  const allShares = rows.flatMap((r) => Object.values(flowShares(r) ?? {}));
  const ceiling = Math.max(40, Math.ceil(Math.max(...allShares) / 20) * 20);
  const x = (i: number) => 35 + (i * 405) / (rows.length - 1);
  const y = (v: number) => 150 - v * 131 / ceiling;
  const ticks = [0, ceiling / 2, ceiling];
  return (
    <section className={style.section} id="job-finding" aria-labelledby="job-finding-title">
      <div className={style.heading}>
        <h2 id="job-finding-title">How quickly do people find work again?</h2>
        <p>Of the people unemployed in the U.S. in {month(rows[rows.length - 2].period)}, how many had jobs by {month(last.period)}?</p>
      </div>
      <dl className={style.metrics} aria-label={`Transitions ending ${month(last.period)}`}>
        {destinations.map((key) => <div key={key} style={{ borderTopColor: lines[key].color, borderTopStyle: key === "employed" ? "solid" : key === "unemployed" ? "dashed" : "dotted" }}>
          <dt>{labels[key]}</dt><dd style={{ color: lines[key].color }}>{number(shares?.[key])}</dd>
        </div>)}
      </dl>
      <figure className={style.chart}>
        <svg viewBox="0 0 455 177" role="img" aria-label={`U.S. unemployed worker transitions from ${month(rows[0].period)} to ${month(last.period)}. Latest: ${number(shares?.employed)} found work, ${number(shares?.unemployed)} remained unemployed, and ${number(shares?.notInLaborForce)} left the labor force. A table with exact values follows.`}>
          {ticks.map((tick) => <g key={tick}><line x1={35} x2={440} y1={y(tick)} y2={y(tick)} stroke="var(--publication-rule)" /><text x={29} y={y(tick) + 4} textAnchor="end">{tick}%</text></g>)}
          {destinations.map((key) => flowSegments(rows, key).map((run) => run.length === 1
            ? <circle key={key + run[0].index} cx={x(run[0].index)} cy={y(run[0].value)} r={2} fill={lines[key].color} />
            : <polyline key={key + run[0].index} fill="none" stroke={lines[key].color} strokeWidth="2.2" strokeLinejoin="round" strokeDasharray={lines[key].dash} points={run.map(r => `${x(r.index)},${y(r.value)}`).join(" ")} />))}
          <text x={35} y={170}>{month(rows[0].period)}</text>
          <text x={440} y={170} textAnchor="end">{month(last.period)}</text>
        </svg>
        <figcaption>Through {month(last.period)}. Seasonally adjusted. The 2025 shutdown left two months without estimates.</figcaption>
      </figure>
      <p className={style.links}>
        <span>A <a href="https://www.clevelandfed.org/publications/economic-commentary/ec-202626-job-finding-and-unemployment-in-the-age-of-ai">Cleveland Fed study</a> found a bigger drop in the chances of finding work for people whose last job involved more tasks AI could do.</span>
      </p>
      <p className={style.links}><span>A <a href="https://anantnyshadham.com/papers/directed-search-with-ai.pdf">randomized U.S. job-search study</a> found pooled AI fit-ranking interventions raised self-reported employment by 6 percentage points, from a 54.9% control rate. The standalone AI arm was not statistically significant. This does not measure net jobs created.</span></p>
      <details className={style.details}>
        <summary>Data and definitions</summary>
        <p>Each percentage divides the number of people in that group by the total across all three groups.</p>
        <p>People leave the labor force when they stop looking for work, for example to study, retire or care for family.</p>
        <div className={style.table} role="region" aria-label="Scrollable monthly worker transitions" tabIndex={0}>
          <table>
            <caption>U.S. transitions from unemployment, by destination month</caption>
            <thead><tr><th scope="col">Month</th>{destinations.map(k => <th key={k} scope="col">{labels[k]}</th>)}</tr></thead>
            <tbody>{[...rows].reverse().map(row => {
              const s = flowShares(row);
              return <tr key={row.period}><th scope="row">{month(row.period)}</th>{destinations.map(k => <td key={k}>{number(s?.[k])}</td>)}</tr>;
            })}</tbody>
          </table>
        </div>
      </details>
      <p className={style.links}><a href={snapshot.source}>BLS worker flows ↗</a><a href={endpoint + "?format=csv"}>CSV</a><a href={endpoint}>JSON</a></p>
    </section>
  );
}
