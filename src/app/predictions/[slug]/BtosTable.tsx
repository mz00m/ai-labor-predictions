import { comparableHistory, BTOS_SLUG } from "@/lib/btos-adoption";
import { getPredictionBySlug } from "@/lib/data-loader";

const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const day = (iso?: string) => iso ? date.format(new Date(iso)) : "Unavailable";
const survey = getPredictionBySlug(BTOS_SLUG)!;
const rows = [...comparableHistory(survey)].reverse();

export default function BtosTable() {
  return (
    <details className="border-y border-slate-200 text-md text-slate-700">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold text-[var(--accent-text)]">
        Survey dates and sampling error for {rows.length} readings
      </summary>
      <p className="mb-3 max-w-2xl">
        Each estimate covers two weeks. The Census Bureau publishes the results later.
        The standard error shows how much an estimate can vary because only a sample of employers answered.
        Small differences between readings may reflect sampling variation.
      </p>
      <p className="mb-3">
        <a className="underline" href="https://www.census.gov/hfp/btos/downloads/National.xlsx">Census national workbook (Excel)</a>
        {" "}· Question 7, Yes. Match each cycle across the estimates, standard errors and dates sheets.
        {" "}<a className="underline" href="https://www.census.gov/hfp/btos/downloads/AI%20Question%20Wording%20Updates.pdf">Question changes (PDF)</a>
      </p>
      <div tabIndex={0} role="region" aria-label="Census survey results, newest first" className="max-h-96 overflow-auto mb-4">
        <table className="w-full text-left text-base tabular-nums">
          <thead className="sticky top-0 bg-slate-100"><tr>
            <th className="p-2" scope="col">Period and cycle</th>
            <th className="p-2" scope="col">Published</th>
            <th className="p-2 text-right" scope="col">Used AI</th>
            <th className="p-2 text-right" scope="col">Standard error (points)</th>
          </tr></thead>
          <tbody>{rows.map(row => (
            <tr key={row.date} className="border-b border-slate-200">
              <th className="p-2 font-normal" scope="row">
                {day(row.referenceStart)} – {day(row.date)}
                <span className="block text-slate-600">Cycle {row.surveyCycle ?? "unavailable"}</span>
              </th>
              <td className="p-2">{day(row.publishedOn)}</td>
              <td className="p-2 text-right font-semibold">{row.value.toFixed(1)}%</td>
              <td className="p-2 text-right">{row.standardErrorPP?.toFixed(2) ?? "—"}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </details>
  );
}
