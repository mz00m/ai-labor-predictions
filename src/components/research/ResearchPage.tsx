"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { EvidenceTier } from "@/lib/types";
import { TIER_CONFIGS } from "@/lib/evidence-tiers";
import { getSourceCountsByTier } from "@/lib/search-sources";
import EvidenceFilter from "@/components/EvidenceFilter";
import confirmedSources from "@/data/confirmed-sources.json";
import { getAllPredictions } from "@/lib/data-loader";
import { SOURCE_COUNT, LINKED_SOURCE_COUNT } from "@/lib/constants";
import { geographies, methods, topics as outcomeOptions, reviewedFacets } from "@/lib/research-facets";
import { isIsoDate, normalizeDate } from "@/lib/research-catalog";

/* ------------------------------------------------------------------ */
/*  Types & data loading                                               */
/* ------------------------------------------------------------------ */

interface SourceEntry {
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

const rawSources = confirmedSources as {
  sources: Record<string, SourceEntry & { _action?: string; verified?: boolean; synthetic?: boolean }>;
};

const allSources: SourceEntry[] = Object.values(rawSources.sources)
  .filter((s) => s.verified === true && s.synthetic !== true && s._action !== "REMOVE")
  .map((s) => ({
    id: s.id,
    title: s.title,
    url: s.url,
    publisher: s.publisher,
    evidenceTier: s.evidenceTier as EvidenceTier,
    datePublished: normalizeDate(s.datePublished) ?? "",
    excerpt: s.excerpt ?? "",
    usedIn: s.usedIn ?? [],
    accessNote: s.accessNote,
  }))
  .sort((a, b) => b.datePublished.localeCompare(a.datePublished) || a.id.localeCompare(b.id, "en"));
const taggedCount = allSources.filter(s => reviewedFacets[s.id]).length;
const sourcesById = new Map(allSources.map((entry) => [entry.id, entry]));

const slugToTitle: Record<string, string> = {};
for (const p of getAllPredictions()) {
  slugToTitle[p.slug] = p.title;
}

const tierCounts = getSourceCountsByTier();
const topics = Object.entries(slugToTitle)
  .filter(([slug]) => allSources.some((source) => source.usedIn.includes(slug)))
  .sort(([, titleA], [, titleB]) => titleA.localeCompare(titleB));
const exportEndpoint = "/api/v1/research/sources";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatDate(iso: string): string {
  const [y, m] = iso.split("-");
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return !y ? "Date not recorded" : !m ? y : `${months[parseInt(m, 10) - 1]} ${y}`;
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

export default function ResearchPage() {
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
  }, []);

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
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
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
  }, [ready, filterKey, dateError]);

  const pending = Boolean(filterKey && request?.key !== filterKey && !dateError);
  const searchError = Boolean(filterKey && request?.key === filterKey && request.error && !dateError);
  const filtered = useMemo(() => dateError ? [] : !filterKey ? allSources :
    request?.key === filterKey ? request.matches : [], [dateError, filterKey, request]);

  // Group by month
  const grouped = useMemo(() => {
    const map = new Map<string, SourceEntry[]>();
    for (const s of filtered) {
      const key = getMonthKey(s.datePublished);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="space-y-0">
      {/* Header */}
      <header className="mb-4">
        <h1 className="publication-title mb-3">
          Research library
        </h1>
      </header>

      {/* Search bar */}
      <div className="relative mb-3">
        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-[var(--muted)]"
          >
            <circle cx="7" cy="7" r="4.5" />
            <path d="M10.5 10.5L14 14" />
          </svg>
        </div>
        <input
          type="text"
          maxLength={200}
          aria-label="Search research by title, publisher or keyword"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, publisher or keyword"
          className="w-full pl-11 pr-4 py-3 text-md rounded-lg border border-strong bg-white text-[var(--foreground)] placeholder:text-[var(--muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)]/40 transition-all"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute inset-y-0 right-0 flex items-center pr-4 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            aria-label="Clear search"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M1 1l12 12M13 1L1 13" />
            </svg>
          </button>
        )}
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-x-4">
        <button type="button" onClick={showUsHiring} className="min-h-11 text-left text-sm font-semibold text-accent-text underline underline-offset-4">
          U.S. hiring studies published since 2024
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
            <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="min-h-11 min-w-0 rounded-md border border-card bg-background px-2 text-base" />
          </label>
          <label className="flex min-w-0 flex-col gap-1">Published through
            <input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="min-h-11 min-w-0 rounded-md border border-card bg-background px-2 text-base" />
          </label>
        </div>
      </details>
      {usesFacets && <p className="mb-2 text-sm text-[var(--muted)]">These filters cover {taggedCount} of {allSources.length} sources. Clear them to search everything.</p>}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex w-full min-w-0 items-center gap-2 text-sm font-semibold sm:w-auto sm:max-w-full">
          Chart
          <select value={topic} onChange={(event) => setTopic(event.target.value)} className="min-h-11 min-w-0 flex-1 rounded-md border border-card bg-background px-2 py-2 text-base sm:text-sm">
            <option value="">All sources</option>
            {topics.map(([slug, title]) => <option key={slug} value={slug}>{title}</option>)}
          </select>
        </label>
        <details className="text-sm">
          <summary className="cursor-pointer py-2.5 font-semibold text-accent-text">Download citations or results</summary>
          <div className="mt-2 space-x-3">
            {!dateError && <>
              <a className="underline underline-offset-4" href={exportHref("csv")}>CSV</a>
              <a className="underline underline-offset-4" href={exportHref("csl-json")}>CSL-JSON</a>
              <a className="underline underline-offset-4" href={exportHref("json")}>JSON</a>
            </>}
            <a className="underline underline-offset-4" href="/llms.txt">Agent guide</a>
          </div>
          <p className="mt-1 max-w-sm text-[var(--muted)]">Choose CSV for a spreadsheet or CSL-JSON for a citation manager.</p>
        </details>
      </div>

      {/* Evidence filter */}
      <EvidenceFilter
        selectedTiers={selectedTiers}
        onChange={setSelectedTiers}
        tierCounts={tierCounts}
        sticky
      />

      {/* Results count */}
      <div className="mt-6 mb-4 flex items-center justify-between">
        <p aria-live="polite" className="text-base text-[var(--muted)]">
          {dateError ? "Choose a valid publication date range." : searchError ? "We couldn’t load these results. Try again." : pending ? "Searching…" : filtered.length === allSources.length
            ? `${filtered.length} sources`
            : `${filtered.length} of ${allSources.length} sources`}
          {!dateError && !searchError && !pending && query && (
            <span>
              {" "}matching &ldquo;{query}&rdquo;
            </span>
          )}
        </p>
        <div className="flex gap-3">
          {TIER_CONFIGS.map((config) => {
            const count = filtered.filter(
              (s) => s.evidenceTier === config.tier
            ).length;
            if (!count) return null;
            return (
              <span
                key={config.tier}
                className="flex items-center gap-1 text-xs text-[var(--muted)]"
              >
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: config.color }}
                />
                {count}
              </span>
            );
          })}
        </div>
      </div>

      <p className="sr-only">{SOURCE_COUNT} verified sources. {LINKED_SOURCE_COUNT} are cited by a research chart.</p>
      {/* Source list grouped by month */}
      {pending || dateError || searchError ? null : grouped.length === 0 ? (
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
          {grouped.map(([monthKey, sources]) => (
            <div key={monthKey}>
              {/* Month header */}
              <div className="sm:sticky sm:top-[49px] z-30 bg-white/95 sm:backdrop-blur-sm border-b border-divider -mx-4 sm:-mx-10 px-4 sm:px-10 py-2 mt-6 first:mt-0">
                <h2 className="text-base font-bold text-[var(--foreground)]">
                  {formatMonthHeader(monthKey)}
                  <span className="ml-2 text-xs font-normal text-[var(--muted)]">
                    {sources.length} source{sources.length !== 1 ? "s" : ""}
                  </span>
                </h2>
              </div>

              {/* Sources in this month */}
              <div className="divide-y divide-black/[0.04]">
                {sources.map((source) => (
                  <SourceRow key={source.id} source={source} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Source row                                                          */
/* ------------------------------------------------------------------ */

function SourceRow({ source }: { source: SourceEntry }) {
  const tierConfig = TIER_CONFIGS[source.evidenceTier - 1];

  return (
    <article className="py-3.5 group scroll-mt-28" id={`source-${source.id}`}>
      <div className="flex items-start gap-3">
        {/* Tier dot */}
        <span
          className="inline-block w-2 h-2 rounded-full mt-1.5 shrink-0"
          style={{ backgroundColor: tierConfig.color }}
          title={tierConfig.label}
        />

        <div className="flex-1 min-w-0">
          {/* Title row */}
          <div className="flex items-start gap-2">
            {source.url ? (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-md font-semibold text-[var(--foreground)] hover:text-[var(--accent)] transition-colors leading-snug"
              >
                {source.title}
              </a>
            ) : (
              <span className="text-md font-semibold text-[var(--foreground)] leading-snug">
                {source.title}
              </span>
            )}
          </div>
          {!source.url && source.accessNote && (
            <p className="text-sm text-[var(--muted)] mt-1 italic">
              {source.accessNote}
            </p>
          )}

          {/* Meta line */}
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="text-sm text-[var(--muted)]">
              {source.publisher}
            </span>
            <span className="text-black/[0.15]">&middot;</span>
            <time dateTime={source.datePublished} className="text-sm text-[var(--muted)]">
              {formatDate(source.datePublished)}
            </time>
            <span className="text-black/[0.15]">&middot;</span>
            <span
              className="text-2xs font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
              style={{
                color: tierConfig.color,
                backgroundColor: `${tierConfig.color}15`,
              }}
            >
              {tierConfig.shortLabel}
            </span>
            <a className="text-sm text-accent-text underline underline-offset-4" href={`${exportEndpoint}?${new URLSearchParams({ id: source.id, format: "csl-json" })}`} aria-label={`Citation for ${source.title}`}>Citation</a>
          </div>

          {/* Excerpt */}
          {source.excerpt && (
            <details className="text-sm text-[var(--muted)]">
              <summary className="cursor-pointer py-2 font-semibold text-accent-text">Read the summary</summary>
              <p className="leading-relaxed">{source.excerpt}</p>
            </details>
          )}

          {/* Used in predictions */}
          {source.usedIn.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {source.usedIn.slice(0, 4).map((slug) => (
                <Link
                  key={slug}
                  href={`/predictions/${slug}`}
                  className="text-2xs font-medium text-[var(--muted)] bg-black/[0.03] hover:bg-black/[0.06] px-2 py-0.5 rounded transition-colors no-underline"
                >
                  {slugToTitle[slug] ?? slug}
                </Link>
              ))}
              {source.usedIn.length > 4 && (
                <span className="text-2xs text-[var(--muted)] px-1 py-0.5">
                  +{source.usedIn.length - 4} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* External link icon */}
        {source.url && (
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 mt-1 text-[var(--muted)] opacity-0 group-hover:opacity-60 hover:!opacity-100 transition-opacity"
            aria-label={`Open ${source.title}`}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 1.5h2.5V4" />
              <path d="M6.5 7.5L12.5 1.5" />
              <path d="M11 8v4.5a1 1 0 01-1 1H2a1 1 0 01-1-1V4.5a1 1 0 011-1H6" />
            </svg>
          </a>
        )}
      </div>
    </article>
  );
}
