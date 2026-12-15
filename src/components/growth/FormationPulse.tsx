import { applicationPulse as applications, workplacePulse as workplaces, percentChange } from "@/lib/formation-pulse";
import s from "./NewFirms.module.css";

const number = new Intl.NumberFormat("en-US").format;

function Bars({ caption, rows }: { caption: string; rows: readonly (readonly [number, number])[] }) {
  const max = Math.max(...rows.map(([, value]) => value));
  return (
    <table className={s.pulseBars}>
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map(([year, value]) => (
          <tr key={year}>
            <th scope="row">{year}</th>
            <td>{number(value)}<span aria-hidden="true" style={{ width: value / max * 100 + "%" }} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function FormationPulse() {
  const [appPrior, appLatest] = applications.totals;
  const [payPrior, payLatest] = applications.projectedFirstPayrolls;
  const [, peak, sitePrior, siteLatest] = workplaces.benchmarks;
  return (
    <>
      <div className={s.pulse}>
        <section aria-labelledby="formation-applications">
          <h3 id="formation-applications">Business applications hit a record</h3>
          <p className={s.note}>Census · {applications.comparisonWindow} each year</p>
          <Bars caption="U.S. applications for business tax IDs, January through November" rows={applications.totals} />
          <p>Up <strong>{percentChange(appPrior[1], appLatest[1]).toFixed(1)}%</strong> from the same months in 2025, already above the previous full-year record.</p>
          <p>Census projects <strong>{number(payLatest)}</strong> of those applicants will run a first payroll within a year, up {Math.round(percentChange(payPrior, payLatest))}%. That’s a forecast, not a count of new employers.</p>
          <div className={s.links}><a href={applications.sources.applications}>Applications data</a><a href={applications.sources.projections}>First-payroll forecast</a></div>
        </section>
        <section aria-labelledby="formation-workplaces">
          <h3 id="formation-workplaces">Young workplaces with payroll edged down</h3>
          <p className={s.note}>BLS · U.S. private workplaces under a year old in March</p>
          <Bars caption="Private U.S. workplaces under one year old with payroll, selected March snapshots" rows={workplaces.benchmarks} />
          <p>Down <strong>{Math.abs(percentChange(sitePrior[1], siteLatest[1])).toFixed(1)}%</strong> from March 2025 and {Math.abs(percentChange(peak[1], siteLatest[1])).toFixed(0)}% below the 2022 peak. These locations had <strong>{(workplaces.latestJobs / 1e6).toFixed(2)} million jobs</strong> in March 2026.</p>
          <div className={s.links}><a href={workplaces.sources.workplaces}>Workplace counts</a><a href={workplaces.sources.jobs}>Jobs at those sites</a></div>
        </section>
      </div>
      <p className={s.note}>The March payroll snapshot predates much of the filing surge and includes new branches of existing firms. The charts track different groups, not the same businesses over time.</p>
    </>
  );
}
