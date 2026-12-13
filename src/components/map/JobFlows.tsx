import { period, previousPeriod, sourceUrl, flowFor, firmsFor, firmSource, firmYear, flowRate, flowPeriod, formatRate } from "./job-flow-data";
import { flowLabels, type FlowMetric } from "./regionalMetrics";

const count = (n: number | null) => n == null ? "No data" : n.toLocaleString("en-US");
const net = (n: number) => n.toLocaleString("en-US", { signDisplay: "exceptZero" });

export function LocalGrowth({ fips, onSelect }: { fips: string; onSelect: (metric: FlowMetric) => void }) {
  const row = flowFor(fips);
  const births = firmsFor(fips);
  if (!row && !births) return null;
  return (
    <section aria-label="Local hiring and new firms" className="px-4 sm:px-5 py-3 border-t border-card bg-teal-50/50 text-sm text-slate-700 tabular-nums">
      {row && <>
        <p className="font-semibold">Private jobs · {period} · All causes</p>
        <p className="mt-1"><b>{count(row.gains)}</b> gained · <b>{count(row.losses)}</b> lost · <b>{net(row.net)}</b> net</p>
        {row.hires != null && <p><b>{count(row.hires)}</b> hires, including replacements</p>}
      </>}
      {births && <p className={row ? "mt-1" : ""}><b>{count(births.firms)}</b> new employer firms · Year to March {firmYear}</p>}
      <button type="button" className="text-accent-text font-semibold underline pt-2 pb-1"
        onClick={() => onSelect(row ? "jobGain" : "newFirms")}>Compare places and see sources →</button>
    </section>
  );
}

export function JobFlowGuide() {
  return (
    <div className="text-base leading-relaxed text-slate-700">
      <h2 className="font-semibold text-lg text-[var(--heading)]">How to read the map</h2>
      <p className="mt-2">Hires include replacements. Net change is the number of jobs gained minus the number lost.</p>
      <p className="mt-3">New firms are businesses with employees on payroll for the first time. The count excludes new branches of existing firms.</p>
      <p className="mt-3">Gray marks places with no data. Rates can fluctuate sharply in small counties.</p>
      <a href="/growth" className="block mt-4 font-semibold underline text-accent-text">U.S. jobs, hiring and new firms</a>
      <a href="#employer-evidence" className="block mt-3 font-semibold underline text-accent-text">How did AI affect staffing?</a>
      <p className="mt-3 text-sm">Census Bureau · <a className="underline" href={sourceUrl}>Jobs and hires</a> · <a className="underline" href={firmSource}>New firms</a></p>
    </div>
  );
}

export function JobFlows({ fips, name, metric = "jobGain" }: { fips: string; name: string; metric?: FlowMetric }) {
  const row = flowFor(fips);
  const births = firmsFor(fips);
  const peak = row ? Math.max(row.gains, row.losses, 1) : 1;
  const rate = flowRate(fips, metric);
  const firms = <div className="border-y border-card bg-teal-50/50 my-3 py-2">
    <h3 className="font-semibold">New employers · Year ending March {firmYear}</h3>
    {births ? <p><b>{count(births.firms)}</b> new firms · <b>{count(births.jobs)}</b> jobs created</p>
      : <p>No published comparison for this area.</p>}
  </div>;
  return (
    <section aria-label="Local job gains and losses" aria-live="polite" className="px-4 sm:px-5 pt-3 pb-4 text-slate-700 tabular-nums">
      <h2 className="text-lg font-bold text-heading">{flowLabels[metric]} · {formatRate(rate, metric)}</h2>
      <p className="text-sm">{name} · {flowPeriod(metric)} · All causes</p>
      {metric === "newFirms" && firms}
      {row ? <>
        <h3 className="font-semibold mt-3">Private jobs · {period}</h3>
        <dl className="mt-1 space-y-1">
          {([["Jobs gained", row.gains, "#0e746a"], ["Jobs lost", row.losses, "#aa4b25"]] as const).map(([label, value, color]) => (
            <div key={label} className="grid grid-cols-[1fr_auto] gap-1 items-baseline">
              <dt className="font-medium">{label}</dt>
              <dd className="font-bold text-xl" style={{ color }}>{count(value)}</dd>
              <dd aria-hidden="true" className="col-span-2 bg-slate-100 rounded-sm h-2 overflow-hidden">
                <div className="h-full" style={{ width: value / peak * 100 + "%", backgroundColor: color }} />
              </dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between font-bold text-heading">
            <dt>Net change</dt><dd>{net(row.net)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <dt>Hires, including replacements</dt><dd className="font-semibold whitespace-nowrap">{count(row.hires)}</dd>
          </div>
        </dl>
      </> : <p role="status" className="py-2">No comparable private job counts for {name} in {period} and {previousPeriod}.</p>}
      {metric !== "newFirms" && firms}
      <p className="mt-2 text-sm">These counts include changes for any reason. They can’t tell us how many jobs AI created or displaced.</p>
      <details key={fips} className="mt-3 text-sm">
        <summary className="font-semibold cursor-pointer text-accent-text text-base">Compare years and see sources</summary>
        {row && <table className="mt-2 w-full tabular-nums text-right">
          <caption className="sr-only">Private job changes in the same quarter of each year</caption>
          <thead><tr><th scope="col" className="text-left">Jobs</th><th scope="col">{previousPeriod}</th><th scope="col">{period}</th></tr></thead>
          <tbody>
            {[
              ["Gained", count(row.priorGains), count(row.gains)],
              ["Lost", count(row.priorLosses), count(row.losses)],
              ["Net change", net(row.priorNet), net(row.net)],
              ["Hires", count(row.priorHires), count(row.hires)],
              ["Gain rate", row.priorGainRate.toFixed(2) + "%", row.gainRate.toFixed(2) + "%"],
              ["Loss rate", row.priorLossRate.toFixed(2) + "%", row.lossRate.toFixed(2) + "%"],
            ].map(([label, prior, now]) => <tr className="border-t border-card" key={label}>
              <th scope="row" className="py-1.5 text-left font-medium">{label}</th><td>{prior}</td><td>{now}</td>
            </tr>)}
          </tbody>
        </table>}
        <p className="mt-2">The <a href={sourceUrl} className="underline">Census Quarterly Workforce Indicators</a> count changes at private workplaces. Hires include workers returning after a break. Rates use average employment at the start and end of the quarter. Seasonal changes count.</p>
        <p className="mt-2"><a href={firmSource} className="underline">Census Business Dynamics Statistics</a> count new firms with employees. {births && metric === "newFirms" && <>Of {count(births.total)} employers here, {formatRate(flowRate(fips, "newFirms"), "newFirms")} were new in the year ending March {firmYear}. </>}A firm can appear in several places.</p>
        <a href="https://github.com/mz00m/ai-labor-predictions/blob/main/docs/local-job-flows.md" className="inline-block mt-2 underline">Coverage and calculations</a>
      </details>
    </section>
  );
}

export function CompareFlows({ id, peer, choices, onChange, metric = "jobGain" }: {
  id: string; peer: string | null; choices: { id: string; name: string }[]; onChange: (id: string) => void; metric?: FlowMetric;
}) {
  if (flowRate(id, metric) == null) return null;
  const items = choices.filter(row => flowRate(row.id, metric) != null);
  const current = items.find(row => row.id === id);
  const other = items.find(row => row.id === peer);
  if (!current) return null;
  return (
    <section aria-label="Compare places" className="border-b border-card pb-5 mb-5 text-base">
      <label className="block font-semibold">
        Compare {current.name} with another {id.length === 2 ? "state" : "county"}
        <select className="mt-2 block w-full min-w-0 rounded-md border border-strong bg-white px-2 py-2 text-base font-normal"
          value={peer ?? ""} onChange={event => onChange(event.target.value)}>
          <option value="">Choose a place…</option>
          {items.map(row => row.id !== id && <option key={row.id} value={row.id}>{row.name}</option>)}
        </select>
      </label>
      {other && <div aria-live="polite" className="mt-4">
        <h3 className="font-semibold text-heading">{flowLabels[metric]}</h3>
        <table className="w-full text-right tabular-nums mt-1 text-sm">
          <thead><tr><th scope="col" className="text-left">Place</th><th scope="col" className="pl-2">{flowPeriod(metric, true)}</th><th scope="col" className="pl-2">{flowPeriod(metric)}</th></tr></thead>
          <tbody>{[current, other].map(place => (
            <tr key={place.id} className="border-t border-card">
              <th scope="row" className="text-left font-medium py-2 [overflow-wrap:anywhere]">{place.name}</th>
              <td className="pl-2">{formatRate(flowRate(place.id, metric, true), metric)}</td>
              <td className="pl-2 font-bold text-heading whitespace-nowrap">{formatRate(flowRate(place.id, metric), metric)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>}
    </section>
  );
}
