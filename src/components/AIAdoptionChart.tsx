"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import survey from "@/data/rps-tracker.json";

const series = [
  { key: "overall", color: "#493998", label: "Any use", population: "All adults" },
  { key: "work", color: "#006d6b", label: "For work", population: "Employed adults" },
] as const;
const latest = survey.series.at(-1)!;

export default function AIAdoptionChart() {
  return (
    <figure className="min-w-0 text-md text-slate-700">
      <figcaption className="mb-3">
        <p className="mb-3">U.S. adults ages 18–64 who reported using generative AI · {latest.quarter}</p>
        <div className="grid grid-cols-2 gap-3">
          {series.map(s => <div key={s.key}>
            <p className="text-base font-medium">{s.population}</p>
            <p style={{color: s.color}} className="font-semibold">
              <strong className="text-heading block sm:inline">{latest[s.key].toFixed(1)}%</strong>{" "}{s.label}
            </p>
          </div>)}
        </div>
      </figcaption>
      <ResponsiveContainer width="100%" height={284}>
        <LineChart data={survey.series} margin={{ top: 8, right: 21, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="quarter" tick={{fontSize:12, fill:"#475569"}} tickLine={false} minTickGap={18} interval="preserveStartEnd" />
          <YAxis width={42} domain={[0, 80]} tick={{fontSize:12, fill:"#475569"}} tickFormatter={v => v + "%"} axisLine={false} tickLine={false} />
          <Tooltip formatter={n => Number(n).toFixed(1) + "%"} />
          {series.map(s => <Line key={s.key} dataKey={s.key} name={s.label} type="linear" stroke={s.color}
            strokeWidth={2.75} strokeDasharray={s.key === "work" ? "6 3" : undefined}
            isAnimationActive={false} dot={{ r: 4, fill: s.key === "work" ? "white" : s.color, strokeWidth: 2 }} />)}
        </LineChart>
      </ResponsiveContainer>
      <p className="text-base">The solid line includes all adults ages 18–64. The dashed line covers only employed adults in that age group. The gap can’t tell us how many people use AI only outside work.</p>
      <details className="mt-1 text-base">
        <summary className="cursor-pointer py-3 font-semibold text-[var(--accent-text)]">All quarterly readings</summary>
        <table className="w-full text-right tabular-nums">
          <thead><tr><th scope="col" className="text-left">Quarter</th><th scope="col">Any use</th><th scope="col">For work</th></tr></thead>
          <tbody>{survey.series.map(row => (
            <tr key={row.quarter} className="border-t border-slate-200">
              <th scope="row" className="text-left py-2 font-normal">{row.quarter}</th>
              <td>{row.overall.toFixed(1)}%</td><td>{row.work.toFixed(1)}%</td>
            </tr>
          ))}</tbody>
        </table>
      </details>
      <p className="text-base text-slate-600">{survey.source.publisher} · Updated {new Date(survey.source.publishedOn).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" })}.
        {" "}FRED data for <a href={survey.source.overall} className="underline">all adults</a> and <a href={survey.source.work} className="underline">employed adults</a>. See the <a href={survey.source.workbook} className="underline">survey workbook</a> for standard errors.
      </p>
    </figure>
  );
}
