"use client";

import { memo, useMemo, useState } from "react";
import type { CountyRiskRow, CountyOccRow } from "./RegionalExplorer";
import type { Metric } from "./regionalMetrics";
import CountyJobs, { JobLinks, type CountyJob } from "./CountyJobs";
import { prettyCategory } from "./types";
import { countyValue } from "./mapFocus";

type CountyProps = { data: CountyRiskRow; detail?: CountyOccRow };
const percent = (value: number) => value > 0 && value < 0.05 ? "<0.1%"
  : value.toLocaleString("en-US", { maximumFractionDigits: 1 }) + "%";
const approximate = (n: number) => Math.round(n).toLocaleString("en-US", { maximumSignificantDigits: 3 });
const integer = (n: number) => n.toLocaleString("en-US");

export const CountyHeadline = memo(function CountyHeadline({ data, metric, usShare }: CountyProps & { metric: Metric; usShare: number }) {
  const share = countyValue(data, "atRiskShare");
  const count = data.totalEmployment * (data.archetypeMix?.["automation-risk"] ?? 0);
  if (share == null) return <p className="p-4">No automation estimate for this county.</p>;

  return (
    <section aria-label="County automation estimate" aria-live="polite" className="px-4 sm:px-5 pt-3 pb-4">
      <div className="flex items-center justify-between gap-3 sm:gap-6">
        <h2 className="text-lg sm:text-2xl leading-snug text-heading font-semibold max-w-[32ch]">
          <span className="block font-bold text-6xl sm:text-7xl tracking-tight text-[#153f73]">{percent(share)}</span>
          of working residents have jobs our model flags for automation.
        </h2>
        <svg viewBox="0 0 100 100" className="w-[27%] max-w-28 shrink-0" aria-hidden="true">
          {Array.from({ length: 100 }, (_, i) => (
            <circle key={i} cx={5 + i % 10 * 10} cy={5 + Math.floor(i / 10) * 10} r="4"
              fill={i < Math.round(share) ? "#153f73" : "#d7e4f1"} />
          ))}
        </svg>
      </div>
      <p className="mt-2 text-md text-slate-700">
        That’s about <strong>{approximate(count)} of {approximate(data.totalEmployment)}</strong> workers who live here.
        The U.S. estimate is <strong>{percent(usShare * 100)}</strong>.
      </p>
      <p className="mt-1 text-base text-slate-600">
        AI could take over many tasks in these jobs. This estimate can’t predict layoffs.
      </p>
      {(data.totalEmployment < 1000 || data.employmentMoe / data.totalEmployment > 0.1) &&
        <p className="mt-2 text-base text-amber-900">Use caution. The Census estimates {integer(data.totalEmployment)} working residents here, with a margin of error of ±{integer(data.employmentMoe)}. The local job mix is uncertain.</p>}
      {metric === "netRisk" && <p className="mt-1 text-base">The map is showing a separate measure, the net risk score of <strong>{data.weightedNetRisk100} out of 100</strong>.</p>}
      <button type="button" className="mt-2 text-md font-semibold text-accent-text hover:underline lg:hidden"
        onClick={() => {
          const target = document.getElementById("county-work");
          target?.focus({ preventScroll: true });
          target?.scrollIntoView({ block: "start" });
        }}>
        Find your job or browse job types ↓
      </button>
    </section>
  );
});

export const CountyNotes = memo(function CountyNotes({ data, period }: CountyProps & { period: string }) {
  return (
    <details className="px-4 sm:px-5 border-t border-card text-base text-slate-700">
      <summary className="py-3 cursor-pointer font-semibold text-accent-text">Where this estimate comes from</summary>
      <div className="space-y-2 pb-4">
        <p>The {period} U.S. Census survey estimates that {integer(data.totalEmployment)} people aged 16 or older who live here have civilian jobs. Some commute elsewhere. The 90% margin of error for this count is ±{integer(data.employmentMoe)}.</p>
        <p>The Census groups similar jobs together. We estimate the jobs within each group using the mix of job titles across the U.S. Local employers may have a different mix.</p>
        <p>The model flags jobs where AI could do much of the work, demand may grow slowly and fewer tasks require a person. Job matches and assumptions can change the result substantially. Some titles lack reliable task data. The survey’s margin of error only applies to the worker count.</p>
        <p>The U.S. comparison uses working residents across the 50 states and D.C. Map colors also include Puerto Rico. Each county or equivalent counts once when ranking colors.</p>
        <a href="#methodology" className="inline-block underline text-accent-text">How we classify jobs</a>
      </div>
    </details>
  );
});

type Group = CountyOccRow["occupationGroups"][number];

function GroupRow({ group, rate, jobs, largest }: {
  group: Group; rate?: number; jobs: CountyJob[]; largest: number;
}) {
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const name = prettyCategory(group.slug);
  const people = group.employment === 0 ? "Under 1 worker" : integer(group.employment) + (group.employment === 1 ? " worker" : " workers");

  return (
    <li data-job-group={group.slug}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(value => !value)}
        className="block w-full py-3 text-left hover:bg-slate-50 focus-visible:outline-offset-[-2px]">
        <span className="flex items-start justify-between gap-2">
          <span className="font-semibold text-md text-heading leading-snug">{name}</span>
          <span className="flex shrink-0 items-center gap-1.5 text-base tabular-nums text-slate-600">
            {group.share === 0 ? "<0.1%" : percent(group.share)} of workers
            <svg className={open ? "rotate-180" : ""} aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
              <path d="M2 5l5 5 5-5" stroke="currentColor" strokeWidth="1.6" fill="none" />
            </svg>
          </span>
        </span>
        <span aria-hidden="true" className="my-1.5 block h-2.5 overflow-hidden rounded-sm bg-[#cbdeef]"
          style={{ width: (100 * group.share / largest) + "%" }}>
          <span className="block h-full bg-[#153f73]" style={{ width: ((rate ?? 0) * 100) + "%" }} />
        </span>
        <span className="block text-base leading-snug tabular-nums text-slate-700">
          {people}
          {rate != null && <strong className="text-[#153f73]">
            {rate === 1 ? " · All tracked titles flagged" : rate === 0 ? " · No tracked titles flagged" : ` · ${percent(rate * 100)} in flagged jobs`}
          </strong>}
        </span>
      </button>
      {open && (
        <div className="mb-3 border-l-2 pl-3 border-[#cbdeef]">
          <p className="mb-2 text-base text-slate-700">
            {group.automationJobs >= 1 && <>About {approximate(group.automationJobs)} local workers in this group have jobs the model flags for automation. </>}
            {rate === 1 && "All the job titles we cover in this group are flagged. That doesn’t mean everyone will lose their job. "}
            {rate === 0 && "The model flags none of the job titles we cover in this group. AI could still change their tasks. "}
            Choose a job to explore its tasks and a separate U.S. risk score.
          </p>
          <JobLinks jobs={all ? jobs : jobs.slice(0, 5)} />
          {jobs.length > 5 &&
            <button type="button" aria-expanded={all} className="text-base py-2 font-semibold text-accent-text hover:underline" onClick={() => setAll(v => !v)}>
              {all ? "Show fewer jobs" : `See all ${jobs.length} job titles`}
            </button>}
        </div>
      )}
    </li>
  );
}

export const CountyBreakdown = memo(function CountyBreakdown({ data, detail, jobs, groupShares, error }: CountyProps & {
  jobs: CountyJob[]; groupShares: Record<string, number>; error: string | null;
}) {
  const [all, setAll] = useState(false);
  const [byRisk, setByRisk] = useState(false);
  const groups = useMemo(() => [...(detail?.occupationGroups ?? [])].sort((a, b) =>
    (byRisk ? b.automationJobs - a.automationJobs : 0) || b.share - a.share
  ), [detail, byRisk]);
  const largest = Math.max(1, ...groups.map(g => g.share));

  return (
    <section id="county-work" aria-label="Explore local jobs" tabIndex={-1} className="scroll-mt-20 outline-none">
      <CountyJobs jobs={jobs} />
      <h2 className="mt-5 border-t border-card pt-4 text-heading-sm font-bold text-heading">
        Job types in {data.name.split(",")[0]}
      </h2>
      {!detail ? <p role="status" className="text-md py-2">
        {error ? "The job breakdown couldn’t load. Reload the page to try again." : "Loading local job groups…"}
      </p> : (
        <>
          <p className="mt-1 text-base text-slate-700">Longer bars mean more workers. Dark blue shows how many work in jobs flagged for automation. Each group uses the U.S. mix of job titles.</p>
          <p className="mt-1 text-base text-slate-700">Select a group to see job titles and risks.</p>
          <div role="group" aria-label="Sort job groups" className="my-3 flex w-fit rounded-md border border-strong overflow-hidden">
            {["Most workers", "Most flagged jobs"].map((label, i) => (
              <button key={label} type="button" aria-pressed={byRisk === !!i} onClick={() => setByRisk(!!i)}
                className={`px-3 py-2 text-base font-medium ${byRisk === !!i ? "bg-[#153f73] text-white" : "text-[#153f73] hover:bg-slate-50"}`}>
                {label}
              </button>
            ))}
          </div>
          <ul aria-label="Job groups" className="divide-y divide-card border-y border-card">
            {(all ? groups : groups.slice(0, 5)).map(group => (
              <GroupRow key={group.slug} group={group} rate={groupShares[group.slug]}
                jobs={jobs.filter(j => j.category === group.slug)} largest={largest} />
            ))}
          </ul>
          {groups.length > 5 && <button type="button" aria-expanded={all} onClick={() => setAll(v => !v)}
            className="w-full text-md text-accent-text font-semibold py-3 hover:underline">
            {all ? "Show fewer groups ↑" : `See all ${groups.length} job groups ↓`}
          </button>}
        </>
      )}
    </section>
  );
});
