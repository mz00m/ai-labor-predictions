import context from "@/data/risk/work-context.json";

const measures = [
  ["faceToFace", "Face-to-face discussions every day"],
  ["proximity", "Working within arm’s reach of others"],
  ["hands", "Handling objects, tools or controls more than half the time"],
] as const;

type Measure = {
  pct: number | null;
  coverage: number;
  firstYear: number | null;
  lastYear: number | null;
  sources: string[];
  minSample: number | null;
  maxSample: number | null;
};
type Setting = Record<(typeof measures)[number][0], Measure>;
const bySlug: Record<string, Setting> = context.bySlug;
const link = "underline text-teal-200 hover:text-white underline-offset-4";

// Preserve exact zeroes and avoid implying that a nearly unanimous result is unanimous.
function percent(value: number) {
  if (value > 0 && value < 0.5) return "<1%";
  if (value > 99.49 && value < 100) return ">99%";
  return Math.round(value) + "%";
}

function range(a: number | null, b: number | null) {
  return a === b ? String(a) : `${a}–${b}`;
}

function method(row: Measure) {
  const sample = row.minSample ? ` · ${range(row.minSample, row.maxSample)} responses per occupation` : "";
  const years = range(row.firstYear, row.lastYear);
  const respondents = row.sources.length > 1 ? "Workers and occupation experts"
    : row.sources[0] === "Incumbent" ? "Workers" : "Occupation experts";
  const coverage = row.coverage < 1 ? ` · ${percent(100 * row.coverage)} of jobs covered` : "";
  return respondents + " · " + years + sample + coverage;
}

// Same descriptive cutoff as the map. It never changes the category or score.
export function CloseContactNote({ slug }: { slug: string }) {
  const proximity = bySlug[slug]?.proximity.pct;
  if (proximity == null || proximity < 50) return null;
  return (
    <p className="mt-4 text-md text-teal-100">
      Close contact is common here. In <a className={link} href="#work-context">O*NET’s survey</a>,{" "}
      {percent(proximity)} of responses described working within arm’s reach of others.
    </p>
  );
}

export default function WorkContext({ slug }: { slug: string }) {
  const row = bySlug[slug];
  if (!row) return null;
  const usable = measures.filter(([key]) => row[key].pct != null);
  if (!usable.length) {
    return (
      <p className="text-sm text-white/75">
        O*NET work setting data cover too few jobs here to estimate how often people work
        face to face or handle objects. Missing data don’t mean the job can be automated.
      </p>
    );
  }

  return (
    <section aria-labelledby="work-setting" className="scroll-mt-24" id="work-context">
      <h2 id="work-setting" className="text-xl font-bold">What the workplace looks like</h2>
      <p className="mt-2 text-white/80">
        These bars show the share of O*NET survey responses describing each condition.
        A job can involve several of them.
      </p>
      <ul className="space-y-4 my-4">
        {measures.map(([key, label]) => {
          const measure = row[key];
          return (
            <li key={key}>
              <div className="flex gap-4 justify-between items-baseline">
                <span>{label}</span>
                {measure.pct == null ? (
                  <span className="text-sm shrink-0 text-white/65">Limited data</span>
                ) : (
                  <strong className="tabular-nums shrink-0 whitespace-nowrap text-teal-200">{percent(measure.pct)}</strong>
                )}
              </div>
              {measure.pct != null && (
                <>
                  <div className="rounded-full h-2 mt-1.5 overflow-hidden bg-white/10" aria-hidden="true">
                    <div className="h-full bg-teal-300" style={{ width: measure.pct + "%" }} />
                  </div>
                  <p className="text-xs text-white/65 mt-1">{method(measure)}</p>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-white/80">
        These are estimates from small samples. They describe how people work,
        without telling us whether their employer could eliminate a position.
      </p>
      <details className="mt-3 text-sm text-white/75 leading-relaxed">
        <summary className="text-teal-200 cursor-pointer">Where the work setting numbers come from</summary>
        <p className="mt-2">
          JobsData combined responses from the U.S. Department of Labor’s{" "}
          <a className={link} href={context.sourceUrl}>O*NET {context.version} Work Context data</a>{" "}
          (<a className={link} href={context.licenseUrl}>CC BY 4.0</a>).
          Dates refer to the records. Respondents may be workers or experts describing the occupation.
          Face-to-face discussions can include coworkers. Handling objects can include computer equipment.
        </p>
        <p className="mt-2">
          We weight related occupations by <a className={link} href={context.weightSource}>{context.year} U.S. employment</a>.
          Each bar needs usable data covering at least half of the jobs in this profile.
          The bars don’t change the five-factor score.{" "}
          <a className={link} href="https://github.com/mz00m/ai-labor-predictions/blob/main/docs/work-context.md">See the calculation</a>.
        </p>
      </details>
    </section>
  );
}
