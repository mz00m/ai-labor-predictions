"use client";

import SourceMaterials from "../SourceMaterials";
import { useState, useMemo, useEffect, useRef } from "react";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { DownloadSimpleIcon } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { LinkSimpleIcon } from "@phosphor-icons/react/dist/ssr/LinkSimple";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { XIcon } from "@phosphor-icons/react/dist/ssr/X";
import Link from "next/link";
import { EvidenceTier } from "@/lib/types";
import { TIER_CONFIGS } from "@/lib/evidence-tiers";
import EvidenceFilter from "@/components/EvidenceFilter";
import ReaderFeedback from "@/components/ReaderFeedback";
import { catalogBibliography } from "@/lib/research-catalog-bibliography";
import { geographies, methods, topics as outcomeOptions, reviewedFacets } from "@/lib/research-facets";
import { isIsoDate } from "@/lib/research-catalog";

/* ------------------------------------------------------------------ */
/*  Types & data loading                                               */
/* ------------------------------------------------------------------ */

export interface SourceEntry {
  id: string;
  title: string;
  url?: string;
  publisher: string;
  evidenceTier: EvidenceTier;
  datePublished: string;
  excerpt?: string;
  usedIn: string[];
  /** Why this source has no public URL (e.g. client-distributed research note). */
  accessNote?: string;
}

const exportEndpoint = "/api/v1/research/sources";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatDate(iso: string): string {
  const [y, m, day] = iso.split("-");
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return !y ? "Date not recorded" : !m ? y : `${months[parseInt(m, 10) - 1]}${day ? ` ${Number(day)},` : ""} ${y}`;
}

function getMonthKey(iso: string): string {
  return iso.slice(0, 7); // "2026-03"
}

function formatMonthHeader(key: string): string {
  const [y, m] = key.split("-");
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return !y ? "Date not recorded" : !m ? y : `${months[parseInt(m, 10) - 1]} ${y}`;
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

const PAGE_SIZE = 50;

type LibraryProps = { chartTitles: Record<string, string>; entries: SourceEntry[] };

export default function ResearchPage({ chartTitles, entries: allSources }: LibraryProps) {
  const sourcesById = useMemo(() => new Map(allSources.map((entry) => [entry.id, entry])), [allSources]);
  const taggedCount = allSources.filter(s => reviewedFacets[s.id]).length;
  const unknownLocationCount = allSources.filter(s => reviewedFacets[s.id]?.geography === "unknown").length;
  const unknownMethodCount = allSources.filter(s => reviewedFacets[s.id]?.method === "unknown").length;
  const topics = useMemo(() => Object.entries(chartTitles)
    .filter(([slug]) => allSources.some((source) => source.usedIn.includes(slug)))
    .sort(([, a], [, b]) => a.localeCompare(b)), [chartTitles, allSources]);
  const [page, setPage] = useState({ filter: "", limit: PAGE_SIZE });
  const [retry, setRetry] = useState(0);
  const [selectedTiers, setSelectedTiers] = useState<EvidenceTier[]>([1, 2, 3, 4]);
  const [query, setQuery] = useState("");

  const [topic, setTopic] = useState("");
  const [ready, setReady] = useState(false);
  const [outcome, setOutcome] = useState("");
  const [geography, setGeography] = useState("");
  const [method, setMethod] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [request, setRequest] = useState<{ key: string; matches: SourceEntry[]; error: boolean }>();
  const dateError = Boolean((from && !isIsoDate(from)) || (to && !isIsoDate(to)) || (from && to && from > to));
  const usesFacets = Boolean(outcome || geography || method);

  function clearFilters() {
    setQuery(""); setTopic(""); setSelectedTiers([1, 2, 3, 4]);
    setOutcome(""); setGeography(""); setMethod(""); setFrom(""); setTo("");
  }

  function showUsHiring() {
    clearFilters();
    setOutcome("hiring"); setGeography("us"); setMethod("observed"); setFrom("2024-01-01");
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get("q")?.slice(0, 200) ?? "");
    const safeOption = (name: string, options: Record<string, string>) => {
      const key = params.get(name);
      return key && Object.prototype.hasOwnProperty.call(options, key) ? key : "";
    };
    setOutcome(safeOption("topic", outcomeOptions));
    setGeography(safeOption("geography", geographies));
    setMethod(safeOption("method", methods));
    const lower = params.get("from");
    const upper = params.get("to");
    if (lower && isIsoDate(lower)) setFrom(lower);
    if (upper && isIsoDate(upper)) setTo(upper);
    const slug = params.get("slug");
    if (slug && topics.some(([key]) => key === slug)) setTopic(slug);
    const tiers = [...new Set((params.get("tier") ?? "").split(",").map(Number))]
      .filter((tier): tier is EvidenceTier => tier >= 1 && tier <= 4 && Number.isInteger(tier));
    if (tiers.length) setSelectedTiers(tiers);
    setReady(true);
  }, [topics]);

  const filters = useMemo(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (topic) params.set("slug", topic);
    if (outcome) params.set("topic", outcome);
    if (geography) params.set("geography", geography);
    if (method) params.set("method", method);
    if (from && isIsoDate(from)) params.set("from", from);
    if (to && isIsoDate(to)) params.set("to", to);
    if (selectedTiers.length < 4) params.set("tier", [...selectedTiers].sort().join(","));
    return params;
  }, [query, topic, selectedTiers, outcome, geography, method, from, to]);
  const filterKey = filters.toString();

  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    for (const name of ["q", "slug", "tier", "topic", "geography", "method", "from", "to"]) url.searchParams.delete(name);
    for (const [name, value] of filters) url.searchParams.set(name, value);
    if (url.href !== window.location.href) {
      url.hash = "";
      window.history.replaceState(window.history.state, "", url);
    }
  }, [filters, ready]);

  function exportHref(format: "json" | "csv" | "csl-json") {
    const params = new URLSearchParams(filters);
    params.set("format", format);
    params.set("limit", "1000");
    return `${exportEndpoint}?${params}`;
  }

  // The server matches both the library and the exports, including author/indexed
  // text and partial publication dates. Abort old lookups when the query changes.
  useEffect(() => {
    if (!ready || !filterKey || dateError) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams(filterKey);
        params.set("limit", "1000");
        const matches: SourceEntry[] = [];
        for (;;) {
          const res = await fetch(`${exportEndpoint}?${params}`, { signal: controller.signal });
          if (!res.ok) throw new Error("Catalog unavailable");
          const page = (await res.json()) as { sources: { id: string }[]; nextOffset: number | null };
          for (const record of page.sources) {
            const source = sourcesById.get(record.id);
            if (!source) throw new Error("Catalog versions differ");
            matches.push(source);
          }
          if (page.nextOffset === null) break;
          params.set("offset", String(page.nextOffset));
        }
        if (!controller.signal.aborted) setRequest({ key: filterKey, matches, error: false });
      } catch {
        if (!controller.signal.aborted) setRequest({ key: filterKey, matches: [], error: true });
      }
    }, 180);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [ready, filterKey, dateError, sourcesById, retry]);

  const pending = Boolean(filterKey && request?.key !== filterKey && !dateError);
  const searchError = Boolean(filterKey && request?.key === filterKey && request.error && !dateError);
  const filtered = useMemo(() => dateError ? [] : !filterKey ? allSources :
    request?.key === filterKey ? request.matches : [], [dateError, filterKey, request, allSources]);

  const limit = page.filter === filterKey ? page.limit : PAGE_SIZE;
  const shown = filtered.slice(0, limit);
  const byMonth = new Map<string, SourceEntry[]>();
  for (const entry of shown) {
    const key = getMonthKey(entry.datePublished);
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key)!.push(entry);
  }
  // An older source may mount after the browser has already tried the fragment.
  // Follow each navigation once. Filtering the library must not reclaim focus.
  const revealedHash = useRef("");
  useEffect(() => {
    if (!ready || pending) return;
    const reveal = () => {
      const hash = window.location.hash;
      if (hash === revealedHash.current) return;
      revealedHash.current = "";
      const index = hash.startsWith("#source-")
        ? filtered.findIndex(s => "#source-" + s.id === hash)
        : -1;
      if (index >= limit) {
        setPage({ filter: filterKey, limit: Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE });
        return;
      }
      if (index < 0) return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      revealedHash.current = hash;
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [ready, pending, filterKey, filtered, limit]);

  const links = new Set(filtered.map((entry) => entry.url).filter(Boolean));
  const linkedCount = filtered.filter((entry) => entry.usedIn.length).length;

  return (
    <div className="space-y-0">
      {/* Header */}
      <header className="mb-4">
        <h1 className="publication-title mb-3">
          Research library
        </h1>
        <p className="publication-deck">
          Find the original research behind a chart or browse the <Link href="/learn/reading-list" className="text-accent-text underline underline-offset-4">weekly reading list</Link>.
        </p>
      </header>

      {/* Search bar */}
      <div className="relative mb-3">
        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
          <MagnifyingGlassIcon size={18} className="text-[var(--muted)]" aria-hidden="true" />
        </div>
        <input
          type="text"
          maxLength={200}
          aria-label="Search research by title, author, publisher, DOI or keyword"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Title, author, DOI or keyword"
          className="w-full pl-11 pr-11 py-3 text-xl rounded-lg border border-strong bg-white text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)]/40 transition-all"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            aria-label="Clear search"
          >
            <XIcon size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mb-2 flex flex-wrap items-center gap-x-4">
        <p className="grow text-md text-[var(--muted)]">Topic, location and evidence type cover {taggedCount} of {allSources.length} entries.</p>
        <button type="button" onClick={showUsHiring} className="min-h-11 text-left text-sm font-semibold text-accent-text underline underline-offset-4">
          U.S. hiring data published since 2024
        </button>
        {filterKey && <button type="button" onClick={clearFilters} className="min-h-11 text-sm text-[var(--muted)] underline underline-offset-4">Clear filters</button>}
      </div>
      <fieldset className="mb-3 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3">
        <legend className="sr-only">Research filters</legend>
        {([
          ["Topic", outcome, setOutcome, outcomeOptions],
          ["Location", geography, setGeography, geographies],
          ["Evidence type", method, setMethod, methods],
        ] as const).map(([label, value, setValue, options]) => (
          <label key={label} className="flex min-w-0 flex-col gap-1 text-sm font-semibold">
            {label}
            <select value={value} onChange={(event) => setValue(event.target.value)} className="min-h-11 w-full min-w-0 rounded-md border border-card bg-background px-2 text-base sm:text-sm">
              <option value="">Any {label.toLowerCase()}</option>
              {Object.entries(options).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
            </select>
          </label>
        ))}
      </fieldset>
      <details className="mb-3 text-sm" open={Boolean(from || to)}>
        <summary className="min-h-11 cursor-pointer py-2.5 font-semibold text-accent-text">Publication dates{from || to ? ` · ${from || "Any"} to ${to || "Any"}` : ""}</summary>
        <div className="grid max-w-xl min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="flex min-w-0 flex-col gap-1">Published from
            <input type="date" aria-invalid={dateError} value={from} onChange={(event) => setFrom(event.target.value)} className="min-h-11 min-w-0 rounded-md border border-card bg-background px-2 text-base" />
          </label>
          <label className="flex min-w-0 flex-col gap-1">Published through
            <input type="date" aria-invalid={dateError} value={to} onChange={(event) => setTo(event.target.value)} className="min-h-11 min-w-0 rounded-md border border-card bg-background px-2 text-base" />
          </label>
        </div>
      </details>
      <details className="mb-3 text-sm text-[var(--muted)]">
        <summary className="cursor-pointer py-1 font-semibold text-accent-text">About these filters</summary>
        <p>Tags describe the original evidence, not the publisher location or a claim that AI caused a result. Unknown means the available source evidence did not establish the detail: {unknownLocationCount} locations and {unknownMethodCount} evidence types. No geographic scope is used for general theory or evidence without a geographic population.</p>
      </details>
      {usesFacets && taggedCount < allSources.length && <p className="mb-2 text-sm text-[var(--muted)]">Only entries with reviewed tags appear.{" "}
        <button type="button" className="font-semibold text-accent-text underline underline-offset-4" onClick={() => { setOutcome(""); setGeography(""); setMethod(""); }}>
          Include untagged entries
        </button></p>}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex w-full min-w-0 items-center gap-2 text-sm font-semibold sm:w-auto sm:max-w-full">
          Chart
          <select value={topic} onChange={(event) => setTopic(event.target.value)} className="min-h-11 min-w-0 flex-1 rounded-md border border-card bg-background px-2 py-2 text-base sm:text-sm">
            <option value="">All sources</option>
            {topics.map(([slug, title]) => <option key={slug} value={slug}>{title}</option>)}
          </select>
        </label>
        <details className="text-sm">
          <summary className="cursor-pointer py-2.5 font-semibold text-accent-text">
            <DownloadSimpleIcon size={17} className="mr-1.5 inline align-text-bottom" aria-hidden="true" />
            Download citations or results
          </summary>
          <div className="mt-2 flex flex-wrap gap-3">
            {!dateError && <>
              <a className="underline underline-offset-4" href={exportHref("csv")}>CSV</a>
              <a className="underline underline-offset-4" href={exportHref("csl-json")}>CSL-JSON</a>
              <a className="underline underline-offset-4" href={exportHref("json")}>JSON</a>
            </>}
            <a className="underline underline-offset-4" href="/llms.txt">Agent guide</a>
          </div>
          <p className="mt-1 max-w-sm text-[var(--muted)]">Choose CSV for a spreadsheet or CSL-JSON for a citation manager. Check the original for missing authors and revisions. Downloads include all matches up to 1,000 entries.</p>
        </details>
      </div>

      {/* Evidence filter */}
      <EvidenceFilter
        selectedTiers={selectedTiers}
        onChange={setSelectedTiers}
      />

      <div className="my-5 flex flex-wrap items-center justify-between gap-2 [overflow-wrap:anywhere]">
        <p role="status" className="text-lg font-semibold">
          {dateError ? "Choose a valid publication date range." : searchError ? "We couldn’t load these results." : pending ? "Searching…" :
            `${filtered.length} ${filtered.length === 1 ? "entry" : "entries"}${filterKey ? " matched" : ""}`}
          {!dateError && !searchError && !pending && filtered.length > 0 && (
            <span className="ml-2 text-md font-normal text-[var(--muted)]">
              {links.size} distinct public {links.size === 1 ? "link" : "links"} · {linkedCount} cited by charts
            </span>
          )}
        </p>
        {searchError && <button type="button" className="min-h-11 text-accent-text underline" onClick={() => { setRequest(undefined); setRetry(v => v + 1); }}>Try again</button>}
        {!pending && !dateError && !searchError && filtered.length > 0 && (
          <p className="w-full text-base text-[var(--muted)]">
            One study can appear under several findings or releases. Dates refer to publication.{" "}
            <Link href="/methodology" className="text-accent-text underline underline-offset-4">How we classify evidence</Link>
          </p>
        )}
      </div>

      <ReaderFeedback surface="research" className="mb-3" />

      {/* Source list grouped by month */}
      {pending || dateError || searchError ? null : byMonth.size === 0 ? (
        <div className="py-16 text-center">
          <p className="text-lg text-[var(--muted)]">
            No sources match your filters.
          </p>
          <button
            onClick={clearFilters}
            className="mt-3 text-base font-semibold text-[var(--accent)] hover:underline"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="space-y-0">
          {Array.from(byMonth).map(([monthKey, sources]) => (
            <section key={monthKey}>
              <h2 className="border-y border-divider bg-[var(--publication-paper)] px-3 py-2 text-lg font-bold text-[var(--heading)]">
                {formatMonthHeader(monthKey)}
              </h2>
              <div className="divide-y divide-[var(--publication-rule)]">
                {sources.map((source) => (
                  <SourceRow key={source.id} source={source} chartTitles={chartTitles} />
                ))}
              </div>
            </section>
          ))}
          {shown.length < filtered.length && (
            <div className="flex flex-wrap items-center justify-center gap-x-5 border-t border-card py-5 text-md">
              <p role="status">Showing {shown.length} of {filtered.length} entries</p>
              <button type="button" className="min-h-11 font-semibold text-accent-text underline underline-offset-4"
                onClick={() => setPage({ filter: filterKey, limit: limit + PAGE_SIZE })}>
                Show {Math.min(PAGE_SIZE, filtered.length - shown.length)} more
              </button>
              {filtered.length > limit + PAGE_SIZE && (
                <button type="button" className="min-h-11 text-accent-text underline underline-offset-4"
                  onClick={() => setPage({ filter: filterKey, limit: filtered.length })}>Show all</button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SourceRow({ source, chartTitles }: { source: SourceEntry; chartTitles: Record<string, string> }) {
  const tier = TIER_CONFIGS[source.evidenceTier - 1];
  const bibliography = catalogBibliography.get(source.id);
  const facets = reviewedFacets[source.id];
  const id = `source-${source.id}`;
  const citation = `${exportEndpoint}?${new URLSearchParams({ id: source.id, format: "csl-json" })}`;
  const charts = source.usedIn.filter((slug) => chartTitles[slug]);

  return (
    <article id={id} tabIndex={-1} className="scroll-mt-28 py-5 target:bg-[var(--accent-light)] focus:bg-[var(--accent-light)] [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-base text-[var(--muted)]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[var(--heading)]">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tier.color }} aria-hidden />
          {tier.shortLabel}
        </span>
        <span>{source.publisher}</span>
        <time dateTime={source.datePublished}>{formatDate(source.datePublished)}</time>
      </div>
      <h3 className="mt-1 max-w-[72ch] text-xl font-bold leading-snug text-[var(--heading)] sm:text-2xl">
        {source.url ? (
          <a href={source.url} target="_blank" rel="noopener noreferrer" className="hover:text-accent-text hover:underline underline-offset-4">
            {source.title}{"\u00a0"}<ArrowUpRightIcon size={16} weight="bold" className="inline align-baseline text-accent-text" aria-hidden="true" />
          </a>
        ) : source.title}
      </h3>
      {facets && (
        <p className="mt-1 text-base text-[var(--muted)]">
          {geographies[facets.geography]} · {methods[facets.method]} · {facets.topics.map(key => outcomeOptions[key]).join(", ")}
        </p>
      )}
      <SourceMaterials id={source.id} />
      {source.accessNote && <p className="mt-2 text-md italic">{source.accessNote}</p>}
      <div className="mt-1 flex flex-wrap items-baseline gap-x-5 text-md">
        {source.excerpt && (
          <details className="max-w-[72ch]">
            <summary className="cursor-pointer py-2.5 font-semibold text-accent-text">
              Read the summary<span className="sr-only"> of {source.title}</span>
            </summary>
            <p className="pb-3 text-lg leading-relaxed">{source.excerpt}</p>
          </details>
        )}
        {charts.length > 0 && (
          <details className="max-w-[65ch]">
            <summary className="cursor-pointer py-2.5 font-semibold text-accent-text">
              {charts.length} related chart{charts.length === 1 ? "" : "s"}
            </summary>
            <ul className="pb-2">
              {charts.map(slug => (
                <li key={slug}>
                  <Link className="inline-block py-2 text-accent-text underline underline-offset-4" href={`/predictions/${slug}`}>{chartTitles[slug]}</Link>
                </li>
              ))}
            </ul>
          </details>
        )}
        <details className="max-w-[65ch]">
          <summary className="cursor-pointer py-2.5 font-semibold text-accent-text">Cite<span className="sr-only"> {source.title}</span></summary>
          {bibliography ? (
            <p>
              {bibliography.authors.map(a => "literal" in a ? a.literal : `${a.given} ${a.family}`).join(", ")}.{" "}
              <cite>{bibliography.title}</cite>. {bibliography.publisher ?? source.publisher}
              {bibliography.date && `, ${formatDate(bibliography.date)}`}.{" "}
              <a className="text-accent-text underline underline-offset-4" href={bibliography.metadataSource}>Publisher record</a>
              {bibliography.doi && <> · <a className="text-accent-text underline underline-offset-4" href={`https://doi.org/${bibliography.doi}`}>DOI {bibliography.doi}</a></>}
            </p>
          ) : <p>Check the original for authors and edition before citing. This download uses the library title and publisher.</p>}
          <a className="inline-flex items-center gap-1.5 py-2.5 text-accent-text underline underline-offset-4" href={citation}>
            <DownloadSimpleIcon size={17} className="shrink-0" aria-hidden="true" />
            Download citation (CSL-JSON)
          </a>
        </details>
        <a href={`/research#${id}`} className="inline-flex items-center gap-1.5 py-2.5 text-[var(--muted)] underline underline-offset-4">
          <LinkSimpleIcon size={16} aria-hidden="true" />
          Permalink<span className="sr-only"> to {source.title}</span>
        </a>
      </div>
    </article>
  );
}
