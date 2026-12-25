/** Offline, read-only review of candidate batches. See docs/research-changes.md. */
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import confirmed from "../src/data/confirmed-sources.json";
import { getAllPredictions } from "../src/lib/data-loader";
import { recurringEvidence } from "../src/lib/recurring-evidence";
import { isIsoDate, isPublicCatalogEntry, normalizeDate } from "../src/lib/research-catalog";
import { catalogBibliography } from "../src/lib/research-catalog-bibliography";

const dimensions = ["metric", "unit", "population", "geography", "period", "baseline", "design"] as const;
type Claim = Record<typeof dimensions[number], string> & { change: number };
type Candidate = { id?: string; title: string; url: string; datePublished?: string; doi?: string; claim?: Claim };
type Ref = { catalogId: string; published: string | null } | { batch: number; row: number };
const normalize = (text: string) => text.normalize("NFKC").toLowerCase().trim().replace(/\s+/g, " ");

function publicLink(value: string) {
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return;
    url.hash = "";
    url.hostname = url.hostname.replace(/^www\./, "");
    for (const key of Array.from(url.searchParams.keys())) {
      if (/^(utm_|fbclid$|gclid$)/i.test(key)) url.searchParams.delete(key);
    }
    url.searchParams.sort();
    return url;
  } catch { return; }
}

function keys(source: Candidate) {
  const url = publicLink(source.url);
  const keys: string[] = [];
  if (source.id) keys.push("id:" + source.id);
  if (url) {
    keys.push("url:" + url.host + url.pathname.replace(/\/$/, "") + url.search);
    const paper = url.hostname === "nber.org" && url.pathname.match(/^\/papers\/(w\d+)\/?$/i);
    if (paper) keys.push("doi:10.3386/" + paper[1].toLowerCase());
    const preprint = url.hostname === "arxiv.org" && url.pathname.match(/^\/(abs|pdf)\/(\d{4}\.\d{4,5})(v\d+)?(\.pdf)?\/?$/i);
    if (preprint) keys.push("arxiv:" + preprint[2]);
  }
  const doi = source.doi || (url && /^(dx\.)?doi\.org$/.test(url.hostname) && url.pathname.slice(1));
  if (doi) keys.push("doi:" + normalize(doi).replace(/^(doi:\s*|https?:\/\/(dx\.)?doi\.org\/)/, ""));
  const title = normalize(source.title).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  if (title) keys.push("title:" + title);
  return new Set(keys);
}

function valid(row: unknown): row is Candidate {
  if (!row || typeof row !== "object") return false;
  const { id, title, url, doi, datePublished, claim } = row as Candidate;
  const text = (v: unknown) => typeof v === "string" && v.trim().length > 0;
  return text(title) && text(url) && Boolean(publicLink(url))
    && (id === undefined || text(id)) && (doi === undefined || text(doi))
    && (datePublished === undefined || (text(datePublished) && Boolean(normalizeDate(datePublished))))
    && (claim === undefined || (claim !== null && Number.isFinite(claim.change) && dimensions.every(d => text(claim[d]))));
}

// Index first, then compare every row. Input order never decides which candidate survives.
export function reviewBatches(batches: unknown[]) {
  const index = new Map<string, Ref[]>();
  const add = (source: Candidate, ref: Ref) => {
    for (const key of keys(source)) {
      const matches = index.get(key) ?? [];
      matches.push(ref);
      index.set(key, matches);
    }
  };
  for (const source of Object.values(confirmed.sources).filter(isPublicCatalogEntry)) {
    const citation = catalogBibliography.get(source.id);
    const ref = { catalogId: source.id, published: normalizeDate(source.datePublished) };
    add(source, ref);
    if (citation) add({ title: citation.title, url: citation.metadataSource, doi: citation.doi }, ref);
  }
  const groups = new Map<string, { ref: Ref; change: number }[]>();
  const candidates = batches.flatMap((list, batch) => {
    if (!Array.isArray(list)) throw new Error(`Batch ${batch + 1} must be a JSON array.`);
    return list.map((source: unknown, row: number) => {
      const ref = { batch: batch + 1, row: row + 1 };
      if (!valid(source)) throw new Error(`Invalid candidate in batch ${ref.batch}, row ${ref.row}.`);
      add(source, ref);
      const claim = source.claim;
      if (claim && claim.change !== 0) {
        const key = JSON.stringify(dimensions.map(d => normalize(claim[d])));
        const entries = groups.get(key) ?? [];
        entries.push({ ref, change: claim.change });
        groups.set(key, entries);
      }
      return { source, ref };
    });
  });
  const review = candidates.map(({ source, ref }) => {
    const matches = new Map<Ref, Set<string>>();
    for (const key of keys(source)) {
      for (const other of index.get(key) ?? []) {
        if (other === ref) continue;
        const reasons = matches.get(other) ?? new Set();
        reasons.add(key.split(":")[0]);
        matches.set(other, reasons);
      }
    }
    return { ...ref, datePublished: source.datePublished ?? null,
      matches: Array.from(matches, ([ref, reasons]) => ({ ...ref, reasons: [...reasons] })) };
  });
  const oppositeSigns = [...groups.values()].filter(rows =>
    rows.some(r => r.change > 0) && rows.some(r => r.change < 0));
  return { review, oppositeSigns };
}

export function triage(asOf: string, batches: unknown[]) {
  if (!isIsoDate(asOf)) throw new Error("Use --as-of YYYY-MM-DD.");
  const feeds = recurringEvidence(Date.parse(asOf));
  const reviewDue = feeds.filter(s => s.due).map(({ id, recorded, checked }) => ({ id, recorded, checked }));
  const charts = getAllPredictions().map(chart => {
    const direct = chart.history.filter(p => !p.isProxy && p.dataType === "observed" && p.metricType !== "projection");
    return { slug: chart.slug, observedSourceCount: new Set(direct.flatMap(p => p.sourceIds)).size,
      proxyRows: chart.history.filter(p => p.isProxy).length };
  }).sort((a, b) => a.observedSourceCount - b.observedSourceCount || a.slug.localeCompare(b.slug));
  return {
    asOf, catalogUpdated: confirmed.lastUpdated, monitored: feeds.length, reviewDue, charts,
    scope: "Review suggestions only. Inspect matches for separate vintages and opposite signs for uncertainty. Counts cover non-proxy observed history, excluding context and forecasts.",
    ...reviewBatches(batches),
  };
}

if (require.main === module) {
  const { values, positionals } = parseArgs({ options: { "as-of": { type: "string" } }, allowPositionals: true });
  const batches = positionals.map((path, i) => {
    try { return JSON.parse(readFileSync(path, "utf8")); }
    catch { throw new Error(`Cannot read JSON batch ${i + 1}.`); }
  });
  console.log(JSON.stringify(triage(values["as-of"] ?? new Date().toISOString().slice(0, 10), batches), null, 2));
}
