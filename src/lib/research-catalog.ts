import { geographies, methods, reviewedFacets, topics, type Geography, type Method, type ResearchFacets, type Topic } from "./research-facets";

/**
 * Public research export. This operates on the curated, static registry only:
 * search text may improve retrieval but is never returned in the export.
 */
export const CATALOG_URL = "https://jobsdata.ai/api/v1/research/sources";
export const CATALOG_VERSION = "1.0";
export const CATALOG_MAX_LIMIT = 1000;
const CATALOG_DEFAULT_LIMIT = 50;

export interface CatalogInputSource {
  id: string;
  title: string;
  publisher: string;
  datePublished: string;
  dateAdded?: string;
  evidenceTier: number;
  usedIn: readonly string[];
  url: string;
  accessNote?: string;
  verified: boolean;
  synthetic?: boolean;
  _action?: string;
}

type PublicationType = "working-paper" | "preprint" | "article" | "report" | "statistical-release";
type Author = { family: string; given: string } | { literal: string };
export interface BibliographyEntry {
  title: string;
  authors: readonly Author[];
  publisher?: string;
  type: PublicationType;
  /** Upstream publication date at its available precision. */
  date?: string;
  doi?: string;
  metadataSource: string;
}

export interface CatalogRecord {
  id: string;
  title: string;
  sourceUrl: string | null;
  publisher: string;
  published: string | null;
  addedToCatalog: string | null;
  publicationType: PublicationType | null;
  authors: readonly Author[];
  evidenceTier: number;
  facets: ResearchFacets | null;
  identifiers: {
    doi: string | null;
    arxiv: string | null;
    nber: string | null;
    ssrn: string | null;
  };
  provenance: {
    catalogEntry: string;
    linkedCharts: Array<{ slug: string; url: string }>;
    accessNote: string | null;
    bibliographySource: string | null;
  };
  /** Upstream title/publisher may differ from the editor’s label for this entry. */
  citation: {
    title: string;
    publisher: string;
    published: string | null;
  };
}

type CatalogFormat = "json" | "csv" | "csl-json";
export type CatalogQuery = {
  q: string;
  tiers: number[];
  from: string | null;
  to: string | null;
  slug: string | null;
  topic: Topic | null;
  geography: Geography | null;
  method: Method | null;
  id: string | null;
  format: CatalogFormat;
  limit: number;
  offset: number;
};

const validSlug = /^[a-z0-9][a-z0-9_-]{0,127}$/i;
const formats = new Set(["json", "csv", "csl-json"]);
const queryKeys = ["q", "tier", "from", "to", "slug", "topic", "geography", "method", "id", "format", "limit", "offset"] as const;
const knownTiers = [1, 2, 3, 4];

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function normalizeDate(value: string | undefined): string | null {
  if (!value) return null;
  if (isIsoDate(value)) return value;
  if (/^\d{4}-\d{2}$/.test(value) && isIsoDate(`${value}-01`)) return value;
  if (/^\d{4}$/.test(value)) return value;
  return null;
}

// Retain year/month-only dates without inventing a day; include intervals that overlap the filter.
function dateOverlaps(value: string | null, from: string | null, to: string | null): boolean {
  if (!from && !to) return true;
  if (!value) return false;
  return (!from || value >= from.slice(0, value.length)) &&
    (!to || value <= to.slice(0, value.length));
}

function getNumber(params: URLSearchParams, name: string, fallback: number, min: number, max: number) {
  const raw = params.get(name);
  if (raw === null) return fallback;
  if (!/^\d{1,7}$/.test(raw) || Number(raw) < min || Number(raw) > max) {
    throw new RangeError(`${name} must be an integer from ${min} to ${max}.`);
  }
  return Number(raw);
}

function facetOption<T extends string>(params: URLSearchParams, key: string, options: Record<T, string>): T | null {
  const raw = params.get(key);
  if (raw === null) return null;
  if (!Object.prototype.hasOwnProperty.call(options, raw)) throw new RangeError(`${key} must be one of: ${Object.keys(options).join(", ")}.`);
  return raw as T;
}

export function parseCatalogQuery(params: URLSearchParams): CatalogQuery {
  for (const name of queryKeys) {
    if (params.getAll(name).length > 1) throw new RangeError(`${name} may appear only once.`);
  }
  const q = (params.get("q") ?? "").trim().replace(/\s+/g, " ");
  if (q.length > 200) throw new RangeError("q must be 200 characters or fewer.");
  const tierParam = params.get("tier");
  if (tierParam !== null && !/^[1-4](,[1-4]){0,3}$/.test(tierParam)) {
    throw new RangeError("tier must be a comma-separated list of tiers 1–4.");
  }
  const tiers = tierParam === null ? knownTiers : Array.from(new Set(tierParam.split(",").map(Number))).sort();
  const from = params.get("from");
  const to = params.get("to");
  if (from !== null && !isIsoDate(from)) throw new RangeError("from must be a valid YYYY-MM-DD date.");
  if (to !== null && !isIsoDate(to)) throw new RangeError("to must be a valid YYYY-MM-DD date.");
  if (from && to && from > to) throw new RangeError("from must not be after to.");
  const slug = params.get("slug");
  const id = params.get("id");
  if (slug !== null && !validSlug.test(slug)) throw new RangeError("slug must be a valid chart slug.");
  if (id !== null && !validSlug.test(id)) throw new RangeError("id must be a valid catalog ID.");
  const format = params.get("format") ?? "json";
  if (!formats.has(format)) throw new RangeError("format must be json, csv or csl-json.");

  return {
    q, tiers, from, to, slug, id,
    topic: facetOption(params, "topic", topics), geography: facetOption(params, "geography", geographies),
    method: facetOption(params, "method", methods), format: format as CatalogFormat,
    limit: getNumber(params, "limit", CATALOG_DEFAULT_LIMIT, 1, CATALOG_MAX_LIMIT),
    offset: getNumber(params, "offset", 0, 0, 1_000_000),
  };
}

function parseSourceUrl(input: string): URL | null {
  try {
    const url = new URL(input);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function readIdentifiers(url: URL | null): CatalogRecord["identifiers"] {
  const nil = { doi: null, arxiv: null, nber: null, ssrn: null };
  if (!url) return nil;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  let path;
  try { path = decodeURIComponent(url.pathname); } catch { return nil; }
  const doi = (host === "doi.org" || host === "dx.doi.org")
    ? path.match(/^\/(10\.\d{4,9}\/[^\s?#]+)$/i)?.[1] ?? null
    : null;
  const arxiv = host === "arxiv.org"
    ? path.match(/^\/(?:abs|pdf)\/(\d{4}\.\d{4,5}(?:v\d+)?|[a-z.-]+\/\d{7}(?:v\d+)?)(?:\.pdf)?$/i)?.[1] ?? null
    : null;
  const nber = host === "nber.org" ? path.match(/^\/papers\/(w\d+)\/?$/i)?.[1] ?? null : null;
  const ssrnKey = host === "papers.ssrn.com" ? url.searchParams.get("abstract_id") : host === "ssrn.com"
    ? path.match(/^\/abstract=(\d+)\/?$/i)?.[1] ?? null : null;
  const ssrn = ssrnKey && /^\d+$/.test(ssrnKey) ? ssrnKey : null;
  return { doi, arxiv, nber, ssrn };
}

function materialize(source: CatalogInputSource, validChartSlugs: ReadonlySet<string>, bibliographic?: BibliographyEntry): CatalogRecord {
  const url = parseSourceUrl(source.url);
  const identifiers = readIdentifiers(url);
  if (bibliographic?.doi) identifiers.doi = bibliographic.doi;
  const published = normalizeDate(source.datePublished);
  const publicationType = bibliographic?.type ?? (identifiers.nber ? "working-paper" : identifiers.arxiv ? "preprint" : null);
  return {
    id: source.id,
    title: source.title,
    sourceUrl: url ? source.url : null,
    publisher: source.publisher,
    published,
    addedToCatalog: normalizeDate(source.dateAdded),
    publicationType,
    authors: bibliographic?.authors ?? [],
    evidenceTier: source.evidenceTier,
    identifiers,
    facets: Object.prototype.hasOwnProperty.call(reviewedFacets, source.id) ? reviewedFacets[source.id] ?? null : null,
    provenance: {
      catalogEntry: `${CATALOG_URL}?id=${encodeURIComponent(source.id)}`,
      linkedCharts: [...new Set(source.usedIn)].filter((slug) => validChartSlugs.has(slug))
        .map((slug) => ({ slug, url: `https://jobsdata.ai/predictions/${slug}` })),
      accessNote: source.accessNote ?? null,
      bibliographySource: bibliographic?.metadataSource ?? null,
    },
    citation: {
      title: bibliographic?.title ?? source.title,
      publisher: bibliographic?.publisher ?? source.publisher,
      published: normalizeDate(bibliographic?.date) ?? published,
    },
  };
}

export function isPublicCatalogEntry(source: { verified?: boolean; synthetic?: boolean; _action?: string }) {
  return source.verified === true && source.synthetic !== true && source._action !== "REMOVE";
}

/** Count the distinct nonempty public links shown in the research library. */
export function countPublicSourceLinks(sources: readonly { url?: string; verified?: boolean; synthetic?: boolean; _action?: string }[]) {
  return new Set(sources.filter(isPublicCatalogEntry).map((source) => source.url).filter(Boolean)).size;
}

export function createCatalog(
  sources: readonly CatalogInputSource[],
  validChartSlugs: ReadonlySet<string>,
  index: Readonly<Record<string, string>>,
  bibliography: ReadonlyMap<string, BibliographyEntry> = new Map(),
) {
  return sources.filter(isPublicCatalogEntry)
    .map((s) => {
      const record = materialize(s, validChartSlugs, bibliography.get(s.id));
      const haystack = [record.id, record.title, record.citation.title, s.publisher, record.citation.publisher, record.sourceUrl,
        ...record.authors.map((a) => "literal" in a ? a.literal : `${a.given} ${a.family}`),
        ...Object.values(record.identifiers), index[s.id]].filter(Boolean).join(" ").toLowerCase();
      return { record, haystack };
    }).sort((a, b) => (
      (b.record.published ?? "").localeCompare(a.record.published ?? "") || a.record.id.localeCompare(b.record.id, "en")
    ));
}

export function catalogPage(catalog: ReturnType<typeof createCatalog>, query: CatalogQuery) {
  const tokens = query.q.toLowerCase().split(" ").filter(Boolean);
  const matched = catalog.filter(({ record, haystack }) =>
    (!query.id || record.id === query.id) &&
    query.tiers.includes(record.evidenceTier) &&
    dateOverlaps(record.published, query.from, query.to) &&
    (!query.topic || record.facets?.topics.includes(query.topic)) &&
    (!query.geography || record.facets?.geography === query.geography) &&
    (!query.method || record.facets?.method === query.method) &&
    (!query.slug || record.provenance.linkedCharts.some(({ slug }) => slug === query.slug)) &&
    tokens.every((token) => haystack.includes(token))
  );
  const items = matched.slice(query.offset, query.offset + query.limit).map(({ record }) => record);
  return { items, total: matched.length, nextOffset: query.offset + items.length < matched.length ? query.offset + items.length : null };
}

export function pageUrl(query: CatalogQuery, offset: number) {
  const url = new URL(CATALOG_URL);
  if (query.q) url.searchParams.set("q", query.q);
  if (query.tiers.length < 4) url.searchParams.set("tier", query.tiers.join(","));
  if (query.from) url.searchParams.set("from", query.from);
  if (query.to) url.searchParams.set("to", query.to);
  if (query.topic) url.searchParams.set("topic", query.topic);
  if (query.geography) url.searchParams.set("geography", query.geography);
  if (query.method) url.searchParams.set("method", query.method);
  if (query.slug) url.searchParams.set("slug", query.slug);
  if (query.id) url.searchParams.set("id", query.id);
  if (query.format !== "json") url.searchParams.set("format", query.format);
  if (query.limit !== CATALOG_DEFAULT_LIMIT) url.searchParams.set("limit", String(query.limit));
  if (offset) url.searchParams.set("offset", String(offset));
  return url.href;
}

export function asCSL(record: CatalogRecord) {
  const type = record.publicationType === "article" ? "article-journal"
    : record.publicationType === "report" || record.publicationType === "statistical-release"
      ? "report" : record.publicationType ? "manuscript" : "document";
  return {
    id: record.id, type, title: record.citation.title, publisher: record.citation.publisher,
    ...(record.authors.length ? { author: record.authors } : {}),
    ...(record.citation.published ? { issued: { "date-parts": [record.citation.published.split("-").map(Number)] } } : {}),
    ...(record.sourceUrl ? { URL: record.sourceUrl } : {}),
    ...(record.identifiers.doi ? { DOI: record.identifiers.doi } : {}),
  };
}

// CSV neutralizes spreadsheet formula-like cells independently of CSV quoting.
function csvCell(value: string | number | null) {
  let text = String(value ?? "");
  if (/^\s*[=+\-@]|^[\t\r\n]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function asCSV(records: readonly CatalogRecord[]) {
  const columns = ["id", "catalog_title", "citation_title", "authors", "catalog_publisher", "citation_publisher", "published", "citation_date", "catalog_added", "publication_type",
    "doi", "arxiv_id", "nber_id", "ssrn_id", "source_url", "evidence_tier", "chart_slugs", "catalog_entry_url", "access_note", "bibliography_source", "topics", "geography", "method"];
  const rows = records.map((r) => [
    r.id, r.title, r.citation.title, r.authors.map((a) => "literal" in a ? a.literal : `${a.given} ${a.family}`).join("; "),
    r.publisher, r.citation.publisher, r.published, r.citation.published, r.addedToCatalog, r.publicationType, r.identifiers.doi,
    r.identifiers.arxiv, r.identifiers.nber, r.identifiers.ssrn, r.sourceUrl, r.evidenceTier, r.provenance.linkedCharts.map(({ slug }) => slug).join("; "),
    r.provenance.catalogEntry, r.provenance.accessNote, r.provenance.bibliographySource, r.facets?.topics.join("; ") ?? null, r.facets?.geography ?? null, r.facets?.method ?? null,
  ].map(csvCell).join(","));
  return [columns.join(","), ...rows].join("\r\n") + "\r\n";
}
