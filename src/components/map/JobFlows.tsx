import { period, previousPeriod, sourceUrl, flowFor } from "./jobFlows";

const count = (n: number) => n.toLocaleString("en-US");
const net = (n: number) => n.toLocaleString("en-US", { signDisplay: "exceptZero" });

export function JobFlowGuide() {
  return (
    <div className="text-base leading-relaxed text-slate-700">
      <h2 className="font-semibold text-lg text-[var(--heading)]">How to read the job loss rate</h2>
      <p className="mt-2">If a workplace starts the quarter with 100 jobs and ends with 95, that counts as five jobs lost.</p>
      <p className="mt-3">The map shows the jobs lost at shrinking and closing businesses as a percentage of average private employment. A place can lose jobs at some businesses and still grow overall.</p>
      <p className="mt-3">These counts include all causes. A job can disappear when someone leaves and the employer doesn’t replace them.</p>
      <p className="mt-3">Gray means matching data were unavailable. Rates can swing widely in small counties and seasonal industries.</p>
      <a href="#employer-evidence" className="block mt-4 font-semibold underline text-accent-text">What do businesses attribute to AI?</a>
      <a className="block mt-3 text-sm underline" href={sourceUrl}>Census Quarterly Workforce Indicators</a>
    </div>
  );
}

export function JobFlows({ fips, name }: { fips: string; name: string }) {
  const row = flowFor(fips);
  if (!row) return (
    <p role="status" className="p-4 text-base">
      No comparable private job counts for {name} in {period} and {previousPeriod}. Gray areas have missing data.
    </p>
  );
  const peak = Math.max(row.gains, row.losses, 1);
  return (
    <section aria-label="Local job gains and losses" aria-live="polite" className="px-4 sm:px-5 pt-3 pb-4 text-slate-700">
      <h2 className="text-xl sm:text-2xl text-[var(--heading)] font-bold">Private jobs in {period}</h2>
      <p className="mt-1 text-base">Workplaces in {name} · <strong>All causes</strong>
        <span className="block">Includes jobs held by people who commute here.</span></p>
      <dl className="mt-4 space-y-2 tabular-nums">
        {([["Jobs gained", row.gains, "#0e746a"], ["Jobs lost", row.losses, "#aa4b25"]] as const).map(([label, value, color]) => (
          <div key={label} className="grid grid-cols-[1fr_auto] gap-1 items-baseline">
            <dt className="font-medium">{label}</dt>
            <dd className="font-bold text-xl" style={{ color }}>{count(value)}</dd>
            <dd aria-hidden="true" className="col-span-2 bg-slate-100 rounded-sm h-2.5 overflow-hidden">
              <div className="h-full" style={{ width: value / peak * 100 + "%", backgroundColor: color }} />
            </dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between text-xl font-bold text-[var(--heading)] pt-1">
          <dt>Net change</dt><dd className="text-xl">{net(row.net)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-base">Jobs lost at shrinking and closing workplaces amounted to <strong>{row.lossRate.toFixed(2)}%</strong> of average private employment, compared with <strong>{row.priorLossRate.toFixed(2)}%</strong> in {previousPeriod}.</p>
      <p className="mt-2 text-base">This includes positions left unfilled. The data can’t tell us how many people were laid off or whether AI played a role.</p>
      <details key={fips} className="mt-3 text-sm">
        <summary className="font-semibold cursor-pointer text-accent-text text-base">Compare years and see sources</summary>
        <table className="mt-2 w-full tabular-nums text-right">
          <caption className="sr-only">Private job changes in the same quarter of each year</caption>
          <thead><tr><th scope="col" className="text-left">Jobs</th><th scope="col">{previousPeriod}</th><th scope="col">{period}</th></tr></thead>
          <tbody>
            {[
              ["Gained", count(row.priorGains), count(row.gains)],
              ["Lost", count(row.priorLosses), count(row.losses)],
              ["Net change", net(row.priorNet), net(row.net)],
              ["Loss rate", row.priorLossRate.toFixed(2) + "%", row.lossRate.toFixed(2) + "%"],
            ].map(([label, prior, now]) => <tr className="border-t border-card" key={label}>
              <th scope="row" className="py-1.5 text-left font-medium">{label}</th><td>{prior}</td><td>{now}</td>
            </tr>)}
          </tbody>
        </table>
        <p className="mt-2">The Census Bureau tracks changes in employment at individual workplaces. We divide losses by the average number of private jobs at the start and end of the quarter. The figures exclude government jobs and self-employment. They are unadjusted for seasonal patterns and include adjustments to protect privacy.</p>
        <a href={sourceUrl} className="inline-block mt-2 underline">Census Quarterly Workforce Indicators</a>
        {" · "}<a href="https://github.com/mz00m/ai-labor-predictions/blob/main/docs/local-job-flows.md" className="underline">Coverage and calculations</a>
      </details>
    </section>
  );
}

export function CompareFlows({ id, peer, choices, onChange }: {
  id: string; peer: string | null; choices: { id: string; name: string }[]; onChange: (id: string) => void;
}) {
  const first = flowFor(id);
  if (!first) return null;
  const items = choices.filter(row => flowFor(row.id));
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
        <h3 className="font-semibold text-[var(--heading)]">Private job loss rates</h3>
        <table className="w-full text-right tabular-nums mt-1 text-sm">
          <thead><tr><th scope="col" className="text-left">Place</th><th scope="col" className="pl-2">{previousPeriod}</th><th scope="col" className="pl-2">{period}</th></tr></thead>
          <tbody>{[current, other].map(place => {
            const row = flowFor(place.id)!;
            return <tr key={place.id} className="border-t border-card">
              <th scope="row" className="text-left font-medium py-2 [overflow-wrap:anywhere]">{place.name}</th>
              <td className="pl-2">{row.priorLossRate.toFixed(2)}%</td>
              <td className="pl-2 font-bold text-[var(--heading)] whitespace-nowrap">{row.lossRate.toFixed(2)}%</td>
            </tr>;
          })}</tbody>
        </table>
      </div>}
    </section>
  );
}
