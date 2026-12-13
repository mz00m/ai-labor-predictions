import displaced from "@/data/risk/displaced-workers.json";

const census = "https://www.census.gov/hfp/btos/downloads/AI_Supplement_Table_2026.xlsx";
const fed = "https://libertystreeteconomics.newyorkfed.org/2026/09/businesses-are-using-ai-to-transform-work-not-cut-jobs/";

// Census BTOS AI supplement, scope 2. Same firm denominator throughout.
// Q25 is multi-select. Only the Q28 answers are mutually exclusive.
const panels = [
  { title: "What happened to tasks?", rows: [
    ["AI helped an employee do a task", 43.7],
    ["AI took over a task", 10.1],
  ], color: "#215c92" },
  { title: "How did AI affect staffing?", rows: [
    ["Stayed the same", 95.7],
    ["Increased because of AI", 2.3],
    ["Decreased because of AI", 2.0],
  ], color: "#0e746a" },
] as const;

export default function EmployerEvidence() {
  return (
    <section id="employer-evidence" className="scroll-mt-24 mt-12 sm:mt-16">
      <p className="text-xs uppercase tracking-widest font-semibold text-teal-800">U.S. Census Bureau · Business survey</p>
      <h2 className="font-bold text-[var(--heading)] text-2xl sm:text-3xl mt-2">Did businesses add or cut jobs because of AI?</h2>
      <p className="text-md mt-3 text-slate-700 max-w-3xl">
        Among U.S. businesses using AI, <strong>2.3%</strong> said it led them to add staff and <strong>2.0%</strong> said it led them to cut staff.
        Most reported no change.
      </p>
      <div className="mt-5 grid sm:grid-cols-2 gap-5 sm:gap-10 border-y border-card py-5">
        {panels.map(({ title, rows, color }) => (
          <div key={title}>
            <h3 className="font-semibold text-lg text-[var(--heading)]">{title}</h3>
            <dl>
              {rows.map(([label, value]) => (
                <div key={label} className="mt-3 grid grid-cols-[1fr_auto] gap-x-2 gap-y-1 text-base items-end">
                  <dt>{label}</dt>
                  <dd className="font-bold tabular-nums" style={{ color }}>{value.toFixed(1)}%</dd>
                  <dd aria-hidden="true" className="col-span-2 h-2 rounded-sm bg-slate-100 overflow-hidden">
                    <div className="h-full" style={{ width: value + "%", backgroundColor: color }} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-slate-600 max-w-3xl">
        Each bar counts businesses using AI. A business could report several task changes.
        A small business and a large employer each count once.
      </p>
      <p className="mt-2 text-sm text-slate-600">
        <a className="underline" href={census}>Census BTOS AI supplement (Excel)</a>, questions 25 and 28.
        Businesses surveyed Nov. 2025–Feb. 2026 reported on the preceding six months.
      </p>
      <details className="mt-4 text-base text-slate-700 max-w-3xl">
        <summary className="font-semibold text-accent-text cursor-pointer">What about hiring and layoffs?</summary>
        <p className="mt-3"><strong>Employers reporting AI effects.</strong> In August 2026, 4% of service firms using AI in a New York and northern New Jersey survey reported layoffs because of AI in the past six months. In the same survey, 34% retrained staff, 15% hired fewer people than they otherwise would have and 13% hired more. Firms could report several changes. <a className="underline" href={fed}>New York Fed survey</a></p>
        <p className="mt-3"><strong>Workers whose position or shift was cut.</strong> About {(displaced.published.abolished / 1e6).toFixed(1)} million U.S. workers aged 20 or older lost or left a job in {displaced.period} because their position or shift was abolished. The survey doesn’t identify AI’s role. <a className="underline" href={displaced.sourceUrl}>BLS Displaced Worker Survey, table 8</a></p>
        <a className="inline-block mt-3 underline text-sm" href="https://github.com/mz00m/ai-labor-predictions/blob/main/docs/employer-evidence.md">Survey wording, samples and uncertainty</a>
      </details>
    </section>
  );
}
