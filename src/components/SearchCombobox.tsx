"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { jobPath, medicalBillingSearchLabel, officialJob } from "@/lib/job-directory";
import type { JobResult } from "@/lib/job-search";
import type { SearchResult } from "@/lib/search-sources";
import styles from "./jobs/Search.module.css";

type Props = { mobile?: boolean; jobsOnly?: boolean; compact?: boolean; onNavigate?: () => void; onTryTasks?: (term: string) => void };
type Hit = JobResult | SearchResult;
type Catalog = typeof import("@/lib/job-lookup");
const isJob = (item: Hit): item is JobResult => "slug" in item;
const keyFor = (hit: Hit) => isJob(hit) ? jobPath(hit) : hit.id;
const suggestions = ["Graphic designer", "Registered nurse", "Software engineer", "Electrician"];
let pending: Promise<Catalog> | undefined;
function loadCatalog() {
  return pending ??= import("@/lib/job-lookup").catch(error => {
    pending = undefined;
    throw error;
  });
}

export default function SearchCombobox({ mobile, jobsOnly, compact, onNavigate, onTryTasks }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [catalog, setCatalog] = useState<Catalog>();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [sources, setSources] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const [prompt, setPrompt] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const submitted = useRef("");
  const id = useId();
  const term = query.trim();
  const { results: jobs, direct } = useMemo(() => {
    const official = term && officialJob(term);
    if (official) return { results: [{ ...official, match: "title" as const }], direct: true };
    if (!catalog || (!jobsOnly && /^ai$/i.test(term))) return { results: [], direct: false };
    if (!term) return { results: suggestions.map(q => catalog.lookupJobs(q, 1).results[0]), direct: false };
    return catalog.lookupJobs(term, jobsOnly ? 8 : 4);
  }, [term, catalog, jobsOnly]);
  const hits: Hit[] = [...jobs, ...sources];
  const index = hits.findIndex(h => keyFor(h) === selected);
  const loading = !catalog && !failed && !direct;
  const message = direct ? "" : failed ? "Occupation list couldn’t load. Try again or browse occupations."
    : !catalog ? "Loading job titles…"
    : !term ? "Try one of these occupations"
    : !hits.length ? "No match yet. Try a shorter title or an occupation code."
    : jobs[0]?.match === "spelling" ? "Check the spelling. Did you mean one of these?"
    : prompt ? "Choose a result or add a specialty."
    : !direct && jobs.length ? "Which occupation fits best?"
    : "";

  const close = useCallback(() => {
    submitted.current = "";
    setOpen(false);
    setSelected("");
    setPrompt(false);
  }, []);
  const clear = useCallback(() => {
    close();
    setQuery("");
    setSources([]);
  }, [close]);
  function prepare() {
    if (catalog) return;
    setFailed(false);
    loadCatalog().then(setCatalog).catch(() => setFailed(true));
  }

  useEffect(clear, [pathname, clear]);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!wrapper.current?.contains(e.target as Node)) close();
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, close]);
  useEffect(() => {
    if (!term || jobsOnly || !open) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const library = await import("@/lib/search-sources").catch(() => null);
      if (cancelled || !library) return;
      const found = library.searchSources(term, 7);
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
    if (isJob(hit)) router.push(jobPath(hit));
    else if (hit.url) window.open(hit.url, "_blank", "noopener,noreferrer");
    else router.push(hit.usedIn.length ? "/predictions/" + hit.usedIn[0] : "/research");
    clear();
    input.current?.blur();
    onNavigate?.();
  }

  function submit() {
    if (loading && term) submitted.current = term;
    if (index >= 0) return choose(hits[index]);
    if (term && direct && jobs.length) return choose(jobs[0]);
    input.current?.focus();
    setOpen(true);
    setPrompt(true);
  }

  useEffect(() => {
    if (!catalog || !open || !term || submitted.current !== term) return;
    submitted.current = "";
    if (direct && jobs[0]) {
      router.push(jobPath(jobs[0]));
      clear();
      input.current?.blur();
      onNavigate?.();
    }
  }, [catalog, open, term, direct, jobs, router, onNavigate, clear]);

  function move(i: number) {
    if (!hits.length) return;
    const active = (i + hits.length) % hits.length;
    setSelected(keyFor(hits[active]));
    requestAnimationFrame(() => document.getElementById(id + "-" + active)?.scrollIntoView({ block: "nearest" }));
  }

  const carry = onTryTasks && term.length <= 120 && term.split(" ").length > 1;
  return (
    <div className={styles.box} data-mode={jobsOnly ? compact ? "compact" : "job" : mobile ? "mobile" : "nav"}
      ref={wrapper} onPointerEnter={prepare}
      onBlur={e=>{if(!wrapper.current?.contains(e.relatedTarget))close()}}>
      <div className={styles.control}>
        <MagnifyingGlassIcon size={18} aria-hidden="true" />
        <input ref={input} role="combobox" aria-autocomplete="list" autoComplete="off" enterKeyHint="search"
          aria-label={jobsOnly ? "Explore an occupation" : "Search occupations and research"} maxLength={180}
          placeholder={jobsOnly ? compact ? "Job title" : "Your job title" : "Jobs and research"}
          value={query} aria-expanded={open} aria-controls={open ? id : undefined}
          aria-activedescendant={open && index >= 0 ? id + "-" + index : undefined}
          onFocus={()=>{prepare();setOpen(true)}} onClick={()=>{if(failed)prepare();setOpen(true)}}
          onChange={e=>{submitted.current="";setQuery(e.target.value);setPrompt(false);setSelected("");setSources([]);setOpen(true)}}
          onKeyDown={e=>{
            if(e.nativeEvent.isComposing) return;
            if(e.key==="Escape" && open){ e.preventDefault();e.stopPropagation();clear();return; }
            if(e.key==="ArrowDown" || e.key==="ArrowUp"){
              e.preventDefault();setOpen(true);
              move(e.key==="ArrowDown" ? index+1 : index < 0 ? hits.length-1 : index-1);
            } else if(e.key==="Enter"){
              e.preventDefault();submit();
            }
          }}/>
        {jobsOnly && !compact && <button type="button" className={styles.go} onClick={submit}>
          See outlook <ArrowRightIcon size={16} weight="bold" aria-hidden="true" />
        </button>}
      </div>
      <span role="status" className="sr-only">{open && (message || hits.length + " results. Use the arrow keys to choose.")}</span>
      {open && <div className={styles.list}>
        {message && <div className={styles.hint}>{message}</div>}
        <ul role="listbox" id={id} aria-label={jobsOnly ? "Occupations" : "Search results"} aria-busy={loading}>
          {hits.map((hit,i)=>{
            const label = isJob(hit) ? medicalBillingSearchLabel(term, hit.code) : undefined;
            return <li key={keyFor(hit)} role="option" id={id+"-"+i} aria-selected={index===i}
              onMouseDown={e=>e.preventDefault()} onClick={()=>choose(hit)}>
              <span>{label ?? (isJob(hit) && hit.specialtyTitle ? hit.specialtyTitle : hit.title)}
                {isJob(hit) ? <small>
                  {(label || (hit.specialtyTitle && hit.specialtyTitle.toLowerCase() !== hit.title.toLowerCase())) && hit.title + " · "}
                  {hit.match === "spelling" ? "Possible spelling · " : hit.match === "related" ? "Related · " : ""}
                  {hit.code ? "BLS " + hit.code : "Career guide"}
                </small> : <small>{hit.publisher}{hit.datePublished && " · "+hit.datePublished.slice(0,4)}</small>}
              </span>
              <small>
                {!isJob(hit) && (hit.url ? "Source" : "Chart")}
                {!isJob(hit) && hit.url
                  ? <ArrowUpRightIcon aria-hidden="true" weight="bold" />
                  : <ArrowRightIcon aria-hidden="true" weight="bold" />}
              </small>
            </li>})}
        </ul>
        {!jobs.length && (failed || (term && catalog)) &&
          <div className={styles.fallback}>
            <Link href="/jobs#by-task" onNavigate={()=>{
              if (carry) onTryTasks(term);
              clear();
              onNavigate?.();
            }}>{carry ? "Try these words in task search →" : "Search by task →"}</Link>
            <Link href="/jobs#occupations" onClick={()=>{clear();onNavigate?.()}}>Browse occupations →</Link>
          </div>}
      </div>}
    </div>
  );
}
