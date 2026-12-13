"use client";

import { useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import LinkArrow from "@/components/LinkArrow";
import { occupationOutcomes as outcomes } from "@/lib/occupation-activity";
import { findJobs, normalize } from "@/lib/job-search";

export type CountyJob = {
  slug: string;
  title: string;
  category: string;
  archetype: string;
  netRisk100?: number;
  limited?: boolean;
};

function searchJobs(jobs: CountyJob[], query: string) {
  const available = new Map(jobs.map(job => [job.slug, job]));
  return findJobs(query, Infinity).flatMap(match => available.get(match.slug) ?? []);
}

export function JobLinks({ jobs, state }: { jobs: CountyJob[]; state?:string }) {
  return (
    <ul className="min-w-0 divide-y divide-card">
      {jobs.map(job => (
        <li key={job.slug}>
          <Link
            href={`/jobs/${job.slug}${state ? "?state="+state : ""}`}
            prefetch={false}
            className="group flex min-h-11 items-center justify-between gap-3 py-2 px-1 rounded text-accent-text hover:bg-accent-light focus-visible:outline-offset-[-2px]"
          >
            <span className="min-w-0 break-words">
              <span className="block text-md leading-snug font-semibold group-hover:underline">{job.title}</span>
              <span className="block text-base text-slate-600">{job.limited ? "Too little task data to rate" : <>{outcomes[job.archetype]}{job.netRisk100 != null && ` · ${job.netRisk100}/100`}</>}</span>
            </span>
            <LinkArrow className="text-md" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function CountyJobs({ jobs, state }: { jobs: CountyJob[]; state?:string }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const term = normalize(query);
  const matches = useMemo(() => term ? searchJobs(jobs, term) : [], [jobs, term]);

  return (
    <div
      role="search"
      aria-labelledby={id}
      className="min-w-0"
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape") {
          setQuery("");
          input.current?.focus();
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          const links = Array.from(results.current?.querySelectorAll("a") ?? []);
          if (!links.length) return;
          event.preventDefault();
          const index = links.indexOf(event.target as HTMLAnchorElement);
          const next = index + (event.key === "ArrowDown" ? 1 : -1);
          (next < 0 ? input.current : links[next])?.focus();
        }
      }}
    >
      <label id={id} htmlFor={`${id}-query`} className="block font-semibold text-lg text-heading">
        Find your job
      </label>
      <input
        id={`${id}-query`}
        ref={input}
        type="search"
        autoComplete="off"
        placeholder="Try nurse or accountant"
        className="mt-1 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2.5 text-xl placeholder:text-slate-500"
        value={query}
        onChange={event => {
          setQuery(event.target.value);
          if (results.current) results.current.scrollTop = 0;
        }}
        onKeyDown={event => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            results.current?.querySelector("a")?.click();
          }
        }}
      />
      <p role="status" className="mt-1 text-base text-slate-600">
        {!query.trim() ? `Search ${jobs.length} U.S. job titles.`
          : matches.length ? `${matches.length} matching job${matches.length === 1 ? "" : "s"} · U.S. estimates`
          : "No matches. Try a broader term like sales or healthcare."}
      </p>
      {matches.length > 0 && <p className="my-1 text-sm text-slate-600">
        Higher scores mean more pressure to automate.
      </p>}
      <div ref={results} className="max-h-72 overflow-y-auto">
        {matches.length > 0 && <JobLinks state={state} jobs={matches} />}
      </div>
    </div>
  );
}
