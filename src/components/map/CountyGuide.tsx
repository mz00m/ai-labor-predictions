"use client";

import { memo, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { CountyRiskRow, CountyOccRow } from "./RegionalExplorer";
import type { Metric } from "./regionalMetrics";
import CountyJobs, { JobLinks, type CountyJob } from "./CountyJobs";
import { prettyCategory } from "./types";
import { countyContact, type ContactGroups, largestModelDifference, type AlternativeModel } from "./countyRisk";
import { countyValue } from "./mapFocus";

type CountyProps = { data: CountyRiskRow; detail?: CountyOccRow };
const percent = (value: number) => value > 0 && value < 0.05 ? "<0.1%"
  : value.toLocaleString("en-US", { maximumFractionDigits: 1 }) + "%";
const approximate = (n: number) => Math.round(n).toLocaleString("en-US", { maximumSignificantDigits: 3 });
const integer = (n: number) => n.toLocaleString("en-US");

function ModelComparison({ data, detail, comparison, usShare }: CountyProps & {
  comparison: AlternativeModel; usShare: number;
}) {
  const alternate = comparison.countyShares[data.fips];
  const primary = data.archetypeMix?.["automation-risk"];
  if (alternate == null || primary == null) return null;
  const driver = detail && largestModelDifference(detail.occupationGroups, comparison.groups);
  return (
    <details className="group mt-3 rounded-lg border border-slate-200 bg-slate-50 text-base text-slate-700">
      <summary className="cursor-pointer list-none flex gap-2 justify-between items-center px-3 py-2.5">
        <span>
          <span className="font-semibold text-teal-800 tabular-nums">{percent(alternate * 100)}</span> with OpenAI’s job ratings
          <span className="block text-accent-text text-sm font-semibold">Why estimates differ</span>
        </span>
        <svg className="group-open:rotate-180 shrink-0" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
          <path d="m2 5 6 6 6-6" stroke="currentColor" strokeWidth="1.8" fill="none" />
        </svg>
      </summary>
      <div className="space-y-3 px-3 pb-3">
        <p>We used the same local Census counts twice. JobsData and OpenAI rate different sets of jobs, use different U.S. job counts and sometimes disagree about what AI can do.</p>
        <table className="w-full text-left tabular-nums text-sm">
          <caption className="sr-only">Share of working residents in jobs at higher risk of automation</caption>
          <thead><tr><th scope="col">Job ratings</th><th scope="col" className="text-right">Here</th><th scope="col" className="text-right">U.S.</th></tr></thead>
          <tbody>
            {[
              { label: "JobsData", color: "#153f73", local: primary, us: usShare },
              { label: "OpenAI", color: "#0f766e", local: alternate, us: comparison.usShare },
            ].map(row => (
              <tr key={row.label} className="border-t border-slate-200">
                <th scope="row" className="py-2 font-medium w-2/5">{row.label}</th>
                {[row.local, row.us].map((rate, i) => (
                  <td key={i} className="pl-3 text-right font-semibold">
                    {percent(rate * 100)}
                    <div aria-hidden="true" className="h-1.5 bg-slate-200 rounded-sm overflow-hidden">
                      <div className="h-full" style={{ width: rate * 100 + "%", backgroundColor: row.color }} />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {driver && <p>The biggest source of the gap here is <strong>{driver.label.toLowerCase().replace("&", "and")}</strong>. In that group, JobsData flags {percent(driver.primary * 100)} of the jobs it rates. OpenAI flags {percent(driver.alternative * 100)}.</p>}
        <p className="text-sm">JobsData calculated both estimates. Neither tells us how many people will lose a job.</p>
        <a href="#model-check" className="block text-sm text-accent-text underline">Can the JobsData model predict layoffs?</a>
        <p className="text-xs text-slate-600">
          We grouped and reweighted occupation data from{" "}
          <a href={comparison.sourceUrl} className="underline">{comparison.attribution}</a>{" "}
          (<a href={comparison.licenseUrl} className="underline">CC BY 4.0</a>).
        </p>
      </div>
    </details>
  );
}

const CountyOutlook = dynamic(() => import("@/app/work-in-2046/County"), {
  ssr: false,
  loading: () => <p role="status" className="py-3 text-sm text-slate-700">Loading local job forecasts…</p>,
});

// Keep the outlook and its state inside the matching county view.
function LocalOutlook() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <div className="px-4 sm:px-5 pb-4">
      <button type="button" ref={toggle} id="county-outlook-toggle" aria-expanded={open} aria-controls="county-outlook"
        onClick={() => setOpen(value => !value)}
        className="scroll-mt-20 w-full flex items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-3 text-left text-base font-semibold text-accent-text hover:bg-indigo-100">
        How could AI change jobs here by 2046?
        <svg width="16" height="16" className={"shrink-0" + (open ? " rotate-180" : "")} aria-hidden="true">
          <path d="M2 5l6 6 6-6" stroke="currentColor" strokeWidth="1.8" fill="none" />
        </svg>
      </button>
      <div id="county-outlook" hidden={!open} role="region" aria-labelledby="county-outlook-toggle">
        {open && <CountyOutlook onClose={() => {
          setOpen(false);
          toggle.current?.focus();
        }} />}
      </div>
    </div>
  );
}

export const CountyHeadline = memo(function CountyHeadline({ data, detail, metric, usShare, comparison, contactGroups, period }: CountyProps & {
  metric: Metric; usShare: number; comparison: AlternativeModel; contactGroups: ContactGroups; period: string;
}) {
  const share = countyValue(data, "atRiskShare");
  const contact = detail && countyContact(detail.occupationGroups, contactGroups);
  const count = data.totalEmployment * (data.archetypeMix?.["automation-risk"] ?? 0);
  if (share == null) return <p className="p-4">No automation estimate for this county.</p>;

  return (<>
    <section aria-label="County automation estimate" aria-live="polite" className="px-4 sm:px-5 pt-3 pb-4">
      <p className="text-sm text-slate-600 mb-1">JobsData estimate using {period} Census data</p>
      <div className="flex items-center justify-between gap-3 sm:gap-6">
        <h2 className="text-lg sm:text-2xl leading-snug text-heading font-semibold max-w-[32ch]">
          <span className="block font-bold text-6xl sm:text-7xl tracking-tight text-[#153f73]">{percent(share)}</span>
          of working residents have jobs where AI could reduce the hours employers need.
        </h2>
        <svg viewBox="0 0 100 100" className="w-[27%] max-w-28 shrink-0" aria-hidden="true">
          {Array.from({ length: 100 }, (_, i) => (
            <circle key={i} cx={5 + i % 10 * 10} cy={5 + Math.floor(i / 10) * 10} r="4"
              fill={i < Math.round(share) ? "#153f73" : "#d7e4f1"} />
          ))}
        </svg>
      </div>
      <p className="mt-2 text-md text-slate-700">
        That’s about <strong>{approximate(count)} of {approximate(data.totalEmployment)}</strong> working residents. Nationwide, we estimate <strong>{percent(usShare * 100)}</strong>.
      </p>
      <p className="mt-1 text-base text-slate-600">
        We flag jobs where AI could take over tasks and demand for new work may grow slowly. The estimate can’t predict layoffs.{" "}
        <a href="#employer-evidence" className="underline text-accent-text">Did employers cut staff?</a>
      </p>
      <ModelComparison key={data.fips} data={data} detail={detail} usShare={usShare} comparison={comparison} />
      {contact && <details key={"contact-" + data.fips} className="mt-2 text-base text-slate-700">
        <summary className="font-semibold text-accent-text cursor-pointer py-1">Which jobs involve close contact?</summary>
        <p className="mt-1">A <a href="/occupation-exposure/speech-language-pathologists" className="underline text-accent-text">speech therapist</a> might use AI for notes and still work face to face with a patient.</p>
        <p className="mt-2">We estimate that <strong>{percent(contact.close)}</strong> of workers in the flagged jobs here often work within arm’s reach of someone else.</p>
        <div aria-hidden="true" className="mt-2 flex h-2.5 rounded-sm bg-slate-200 overflow-hidden">
          <span className="bg-teal-700" style={{ width: contact.close + "%" }} />
          <span className="ml-auto bg-slate-500" style={{ width: contact.unknown + "%" }} />
        </div>
        <ul className="text-sm mt-1 space-y-1">
          {([["Common", contact.close, "bg-teal-700"], ["Less common", Math.max(0, 100 - contact.close - contact.unknown), "bg-slate-200"], ["Unknown", contact.unknown, "bg-slate-500"]] as const)
            .map(([label, value, color]) => <li key={label} className="flex gap-2 items-center">
              <span aria-hidden="true" className={"w-2.5 h-2.5 rounded-sm " + color} />{label}
              <span className="ml-auto tabular-nums">{percent(value)}</span>
            </li>)}
        </ul>
        <p className="mt-2 text-sm">We use the national mix of jobs in each local job group. “Common” means at least half of the weighted O*NET responses for a job reported working that close. This cutoff describes working conditions. It doesn’t tell us which jobs are safe. <a href="https://github.com/mz00m/ai-labor-predictions/blob/main/docs/work-context.md" className="underline">Data and limitations</a></p>
      </details>}
      {(data.totalEmployment < 1000 || data.employmentMoe / data.totalEmployment > 0.1) &&
        <p className="mt-2 text-base text-amber-900">This estimate is less certain. The Census estimates {integer(data.totalEmployment)} working residents here, with a margin of error of ±{integer(data.employmentMoe)}. The local job mix is uncertain.</p>}
      {metric === "netRisk" && <p className="mt-1 text-base">The map colors show a different measure. This county’s five-factor score is <strong>{data.weightedNetRisk100} out of 100</strong>.</p>}
      <button type="button" className="mt-2 text-md font-semibold text-accent-text hover:underline lg:hidden"
        onClick={() => {
          const target = document.getElementById("county-work");
          target?.focus({ preventScroll: true });
          target?.scrollIntoView({ block: "start" });
        }}>
        Find your job or browse job types ↓
      </button>
    </section>
    {data.fips === "42003" && <LocalOutlook />}
  </>);
});

export const CountyNotes = memo(function CountyNotes({ data, period }: CountyProps & { period: string }) {
  return (
    <details className="px-4 sm:px-5 border-t border-card text-base text-slate-700">
      <summary className="py-3 cursor-pointer font-semibold text-accent-text">How we estimated the share of workers</summary>
      <div className="space-y-2 pb-4">
        <p>The {period} U.S. Census survey estimates that {integer(data.totalEmployment)} people aged 16 or older who live here have civilian jobs. Some commute elsewhere. The 90% margin of error for this count is ±{integer(data.employmentMoe)}.</p>
        <p>The Census groups similar jobs together. For example, it tells us how many people do office work. We use national figures to estimate how many of those workers have each job title. Local employers may hire a different mix.</p>
        <p>We base each group’s estimate on the job titles we could rate. Using different titles can change the percentage. The Census margin of error applies only to the count of working residents.</p>
        <p>The U.S. comparison uses working residents across the 50 states and D.C. Map colors also include Puerto Rico. Each county or equivalent counts once when ranking colors.</p>
        <p>We corrected job matches and removed unsupported scores on December 12, 2026. A revised estimate can change even if the number of people working here stays the same.</p>
        <a href="#methodology" className="inline-block underline text-accent-text">How we classify and check the estimates</a>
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
            {rate === 1 ? " · All rated titles flagged" : rate === 0 ? " · No rated titles flagged" : ` · ${percent(rate * 100)} in flagged jobs`}
          </strong>}
        </span>
      </button>
      {open && (
        <div className="mb-3 border-l-2 pl-3 border-[#cbdeef]">
          <p className="mb-2 text-base text-slate-700">
            {group.automationJobs >= 1 && <>About {approximate(group.automationJobs)} residents in this group work in jobs we flag for automation. </>}
            {rate === 1 && "All the job titles we could rate in this group are flagged. That doesn’t mean everyone will lose their job. "}
            {rate === 0 && "The model flags none of the job titles we could rate in this group. AI could still change their tasks. "}
            Choose a job to see how its tasks could change.
          </p>
          {jobs.some(job => job.limited) && (
            <p className="mb-2 text-sm text-slate-600">
              We could rate {jobs.filter(job => !job.limited).length} of {jobs.length} titles in this group. We left out titles with too little task data when calculating the percentage.
            </p>
          )}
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
          <p className="mt-1 text-base text-slate-700">Longer bars mean more residents work in that field. Dark blue shows the estimated share in flagged jobs. Choose a group to see the job titles.</p>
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
