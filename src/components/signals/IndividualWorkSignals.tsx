import data from "@/data/openai-signals/us-individual-work.json";

const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
const monthLabel = (s: string) => new Intl.DateTimeFormat("en-US", {
  month: "short", year: "numeric", timeZone: "UTC",
}).format(new Date(s));
const quarterLabel = (s: string) => `Q${Math.ceil(Number(s.slice(5, 7)) / 3)} ${s.slice(0, 4)}`;
const latest = data.monthly.at(-1)!;
const quarter = data.quarterly.at(-1)!;
const values = Object.entries(quarter.activities);
const top = values.filter(([name]) => name !== "Other IWA").sort((a, b) => b[1] - a[1]).slice(0, 5);
const topNames = new Set([...top.map(([name]) => name), "Other IWA"]);
const otherNamed = values.filter(([name]) => !topNames.has(name)).reduce((sum, [, share]) => sum + share, 0);
const otherIwa = values.find(([name]) => name === "Other IWA")![1];
const chart = data.monthly.map((p, i) => [40 + i * 350 / (data.monthly.length - 1), 120 - p.workShare / .5 * 105]);

export default function IndividualWorkSignals() {
  return (
    <section id="openai-individual-signals" className="border-y border-slate-200 py-6 space-y-4 scroll-mt-8">
      <h2 className="text-2xl font-semibold text-slate-900">What are people using ChatGPT for at work?</h2>
      <p className="text-sm text-slate-700">U.S. individual ChatGPT messages, not the share of workers or businesses using AI. Enterprise use and Codex aren’t included.</p>
      <div className="grid gap-6 sm:grid-cols-2">
        <figure className="min-w-0">
          <figcaption className="text-sm text-slate-700">
            <strong className="text-2xl text-slate-900">{pct(latest.workShare)}</strong>{" "}
            of U.S. messages were work-related in {monthLabel(latest.month)}.
          </figcaption>
          <svg viewBox="0 0 404 141" aria-hidden="true" className="mt-3 w-full text-teal-700">
            {[0, .25, .5].map((tick) => {
              const y = 120 - tick / .5 * 105;
              return <g key={tick}><line x1="40" x2="390" y1={y} y2={y} stroke="#cbd5e1" /><text x="35" y={y + 4} textAnchor="end" fill="#475569" fontSize="11">{tick * 100}%</text></g>;
            })}
            <polyline points={chart.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="3" />
            <circle cx={chart.at(-1)![0]} cy={chart.at(-1)![1]} r="4" fill="currentColor" />
            <text x="40" y="137" fill="#475569" fontSize="11">{monthLabel(data.monthly[0].month)}</text>
            <text x="390" y="137" textAnchor="end" fill="#475569" fontSize="11">{monthLabel(latest.month)}</text>
          </svg>
          <details className="mt-2 text-xs text-slate-700">
            <summary className="cursor-pointer underline">View monthly values</summary>
            <table className="mt-2 w-full text-left">
              <thead><tr><th scope="col">Month</th><th scope="col" className="text-right">Work-related share</th></tr></thead>
              <tbody>{data.monthly.map((p) => <tr key={p.month}><th scope="row" className="font-normal">{monthLabel(p.month)}</th><td className="text-right tabular-nums">{pct(p.workShare)}</td></tr>)}</tbody>
            </table>
          </details>
        </figure>
        <figure className="min-w-0">
          <figcaption className="text-sm font-medium text-slate-900">Top work activities · {quarterLabel(quarter.quarter)}</figcaption>
          <p className="mb-2 text-xs text-slate-600">Share of U.S. work-related messages, grouped by O*NET activity.</p>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {top.map(([name, share]) => (
              <li key={name}>
                <div className="flex justify-between gap-2"><span>{name}</span><span className="shrink-0 tabular-nums">{pct(share)}</span></div>
                <div aria-hidden="true" className="h-1 rounded bg-slate-200"><div className="h-full rounded bg-teal-700" style={{ width: `${100 * share}%` }} /></div>
              </li>
            ))}
            <li className="flex justify-between gap-2"><span>Remaining named activities</span><span className="tabular-nums">{pct(otherNamed)}</span></li>
            <li className="flex justify-between gap-2"><span>Other IWA (publisher’s category)</span><span className="tabular-nums">{pct(otherIwa)}</span></li>
          </ul>
        </figure>
      </div>
      <p className="text-xs text-slate-600">
        <a href="https://openai.com/signals/data/" className="underline">OpenAI Signals v3.0 (CC BY 4.0)</a>.
        {" "}Messages are classified automatically; shares are privacy-protected and rounded. These figures do not measure time spent, job performance or automation.
      </p>
    </section>
  );
}
