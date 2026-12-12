"use client";

import { useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import LinkArrow from "@/components/LinkArrow";
import { occupationOutcomes as outcomes } from "@/lib/occupation-activity";
import { prettyCategory } from "./types";

export type CountyJob = {
  slug: string;
  title: string;
  category: string;
  archetype: string;
  netRisk100?: number;
  limited?: boolean;
};

// Everyday names that don't appear in the published occupation titles.
const aliases: Record<string, string[]> = {
  "registered-nurses": ["nurse", "rn", "nursing"],
  "licensed-practical-and-licensed-vocational-nurses": ["lpn", "lvn"],
  "nursing-assistants": ["cna", "nurse aide"],
  "physicians-and-surgeons": ["doctor"],
  "accountants-and-auditors": ["cpa", "accounting"],
  "software-developers": ["software engineer", "coder", "qa tester"],
  "information-security-analysts": ["cybersecurity"],
  "computer-support-specialists": ["tech support", "it support", "help desk"],
  "human-resources-specialists": ["hr", "recruiter"],
  "human-resources-managers": ["hr manager"],
  "project-management-specialists": ["project manager"],
  "postsecondary-teachers": ["professor", "college teacher"],
  "kindergarten-and-elementary-school-teachers": ["teacher", "primary school teacher"],
  "waiters-and-waitresses": ["server"],
  "food-and-beverage-serving-and-related-workers": ["barista"],
  "heavy-and-tractor-trailer-truck-drivers": ["trucker", "truck driver"],
  "lawyers": ["attorney"],
  "real-estate-brokers-and-sales-agents": ["realtor"],
};

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function searchJobs(jobs: CountyJob[], query: string) {
  const words = query.split(" ");
  return jobs.flatMap(job => {
    const title = normalize(job.title);
    const names = aliases[job.slug] ?? [];
    const terms = normalize([title, ...names, job.category, prettyCategory(job.category)].join(" ")).split(" ");
    if (!words.every(word => terms.some(term => term.startsWith(word)))) return [];
    const rank = title === query || names.includes(query) ? 0
      : title.startsWith(query) ? 1 : title.includes(query) ? 2 : 3;
    return [{ job, rank }];
  }).sort((a, b) => a.rank - b.rank || a.job.title.localeCompare(b.job.title, "en-US"))
    .map(match => match.job);
}

export function JobLinks({ jobs }: { jobs: CountyJob[] }) {
  return (
    <ul className="min-w-0 divide-y divide-card">
      {jobs.map(job => (
        <li key={job.slug}>
          <Link
            href={`/occupation-exposure/${job.slug}`}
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

export default function CountyJobs({ jobs }: { jobs: CountyJob[] }) {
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
        {!query.trim() ? `Search ${jobs.length} job titles to see how AI could affect your work.`
          : matches.length ? `${matches.length} matching job${matches.length === 1 ? "" : "s"} · U.S. estimates`
          : "No matches. Try a broader term like sales or healthcare."}
      </p>
      {matches.length > 0 && <p className="my-1 text-sm text-slate-600">
        The label describes how work might change. The score also considers adoption speed and how easily workers could switch jobs.
      </p>}
      <div ref={results} className="max-h-72 overflow-y-auto">
        {matches.length > 0 && <JobLinks jobs={matches} />}
      </div>
    </div>
  );
}
