"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { findJobs, suggestJobs, type JobTitle } from "@/lib/job-search";
import type { SearchResult } from "@/lib/search-sources";
import styles from "./jobs/Search.module.css";

type Props = { mobile?: boolean; jobsOnly?: boolean; compact?: boolean };
type Hit = JobTitle | SearchResult;
const isJob = (item: Hit): item is JobTitle => "slug" in item;
const suggestions = ["Graphic designer", "Nurse", "Software engineer", "Electrician"];
const examples = suggestions.map(q => findJobs(q, 1)[0]);

export default function SearchCombobox({ mobile, jobsOnly, compact }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [sources, setSources] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const id = useId();
  const term = query.trim();
  const jobs = term ? (!jobsOnly && /^ai$/i.test(term) ? [] : findJobs(term, jobsOnly ? 8 : 4)) : examples;
  const possible = jobsOnly && term && !jobs.length ? suggestJobs(term) : [];
  const hits: Hit[] = [...jobs, ...possible, ...sources];
  const chooseByDefault = possible.length === 0;
  const feedbackId = id + "-feedback";
  const feedback = term && !hits.length ? "No matches. Try a shorter job title or browse all jobs." :
    possible.length ? "Possible spelling matches" : "";

  function clear() {
    setOpen(false);
    setQuery("");
    setSources([]);
    setIndex(-1);
  }

  useEffect(clear, [pathname]);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    if (!term || jobsOnly || !open) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const { searchSources } = await import("@/lib/search-sources");
      if (cancelled) return;
      const found = searchSources(term, 7);
      if (/robot/i.test(term)) found.unshift({
        id: "easter-egg-robots", title: "Probably not. But your tasks might change.",
        publisher: "Ask about robots", excerpt: "", evidenceTier: 4,
        usedIn: ["overall-us-displacement"], datePublished: "",
      });
      setSources(found);
    }, 100);
    return () => { clearTimeout(timer); cancelled = true; };
  }, [term, jobsOnly, open]);

  function choose(hit: Hit) {
    if (isJob(hit)) router.push("/jobs/" + hit.slug);
    else if (hit.url) window.open(hit.url, "_blank", "noopener,noreferrer");
    else router.push(hit.usedIn.length ? "/predictions/" + hit.usedIn[0] : "/research");
    clear();
    input.current?.blur();
  }

  function move(i: number) {
    if (!hits.length) return;
    const active = (i + hits.length) % hits.length;
    setIndex(active);
    document.getElementById(id + "-" + active)?.scrollIntoView({ block: "nearest" });
  }

  return (
    <div className={styles.box} data-mode={jobsOnly ? compact ? "compact" : "job" : mobile ? "mobile" : "nav"}
      ref={wrapper} onBlur={e=>{if(!wrapper.current?.contains(e.relatedTarget))setOpen(false)}}>
      <div className={styles.control}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
        </svg>
        <input ref={input} role="combobox" aria-autocomplete="list" autoComplete="off" enterKeyHint="search"
          aria-label={jobsOnly ? "Find your job" : "Search jobs and research"}
          placeholder={jobsOnly ? compact ? "Find another job" : "Enter your job title" : "Jobs and research"}
          value={query} aria-expanded={open} aria-controls={open ? id : undefined}
          aria-describedby={open && feedback ? feedbackId : undefined}
          aria-activedescendant={open && index >= 0 && index < hits.length ? id + "-" + index : undefined}
          onFocus={()=>setOpen(true)} onClick={()=>setOpen(true)}
          onChange={e=>{setQuery(e.target.value);setIndex(-1);setSources([]);setOpen(true)}}
          onKeyDown={e=>{
            if(e.nativeEvent.isComposing) return;
            if(e.key==="Escape" && open){ e.preventDefault();e.stopPropagation();setOpen(false);setIndex(-1);return; }
            if(e.key==="ArrowDown" || e.key==="ArrowUp"){
              e.preventDefault();setOpen(true);
              move(e.key==="ArrowDown" ? index+1 : index < 0 ? hits.length-1 : index-1);
            } else if(e.key==="Enter" && open && hits.length && (index>=0 || (term && chooseByDefault))){
              e.preventDefault();choose(hits[Math.max(0,index)]);
            }
          }}/>
        {jobsOnly && !compact && <button type="button" className={styles.go} onClick={()=>{
          if(term && hits.length && (index >= 0 || chooseByDefault)) choose(hits[Math.max(0,index)]);
          else {input.current?.focus();setOpen(true);}
        }}>Find my job <span aria-hidden="true">→</span></button>}
      </div>
      <span id={feedbackId} role="status" className="sr-only">{open ? feedback : ""}</span>
      {open && <ul className={styles.list} role="listbox" id={id} aria-label={jobsOnly ? "Jobs" : "Search results"}>
        {!term && <li role="presentation" className={styles.hint}>Try one of these jobs</li>}
        {!!possible.length && <li role="presentation" className={styles.hint}>{feedback}</li>}
        {hits.map((hit,i)=>
          <li key={isJob(hit) ? hit.slug : hit.id} role="option" id={id+"-"+i} aria-selected={index===i}
            onMouseDown={e=>e.preventDefault()} onMouseMove={()=>setIndex(i)} onClick={()=>choose(hit)}>
            <span>{hit.title}
              {!isJob(hit) && <small>{hit.publisher}{hit.datePublished && " · "+hit.datePublished.slice(0,4)}</small>}
            </span>
            <small>{isJob(hit) ? "Job →" : hit.url ? "Source ↗" : "Chart →"}</small>
          </li>)}
        {!hits.length && <li role="presentation" className={styles.hint}>{feedback}</li>}
      </ul>}
    </div>
  );
}
