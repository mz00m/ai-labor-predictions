import {
  CATALOG_URL, createCatalog, isIsoDate, normalizeDate, parseCatalogQuery,
  type CatalogInputSource,
} from "./research-catalog";

const changesUrl = "https://jobsdata.ai/api/v1/research/changes";
const kinds = ["added", "revised"] as const;
type ChangeKind = (typeof kinds)[number];
type Revision = { revisedOn: string; recordedOn?: string; priorCatalogDate?: string };

export function buildChanges(
  sources: readonly CatalogInputSource[],
  charts: ReadonlySet<string>,
  revisions: Readonly<Record<string, readonly Revision[]>>,
) {
  // Reuse the catalog's public-only selection, safe URLs and real chart links.
  const catalog = createCatalog(sources, charts, {});
  const coverage = {
    publicSources: catalog.length, sourcesWithoutAddedDate: 0, revisionsWithoutRecordedDate: 0,
  };

  const changes = catalog.flatMap(({ record }) => {
    function event(kind: ChangeKind, recordedOn: string, revision?: Revision) {
      return {
        kind, recordedOn, id: record.id,
        published: record.published,
        revisedOn: normalizeDate(revision?.revisedOn),
        priorCatalogDate: normalizeDate(revision?.priorCatalogDate),
        title: record.title, publisher: record.publisher, sourceUrl: record.sourceUrl,
        catalogEntry: record.provenance.catalogEntry,
        linkedCharts: record.provenance.linkedCharts,
      };
    }

    const events = [];
    if (record.addedToCatalog && isIsoDate(record.addedToCatalog)) {
      events.push(event("added", record.addedToCatalog));
    } else {
      coverage.sourcesWithoutAddedDate++;
    }
    // Never substitute publication, retrieval or manuscript dates for a catalog action.
    if (Object.hasOwn(revisions, record.id)) {
      for (const revision of revisions[record.id]) {
        if (revision.recordedOn && isIsoDate(revision.recordedOn)) {
          events.push(event("revised", revision.recordedOn, revision));
        } else {
          coverage.revisionsWithoutRecordedDate++;
        }
      }
    }
    return events;
  });
  changes.sort((a, b) => b.recordedOn.localeCompare(a.recordedOn)
    || a.id.localeCompare(b.id, "en") || a.kind.localeCompare(b.kind)
    || (b.revisedOn ?? "").localeCompare(a.revisedOn ?? ""));
  return { coverage, changes };
}

const filters = new Set(["since", "until", "kind", "slug", "limit", "offset"]);

export function changesPage(feed: ReturnType<typeof buildChanges>, params: URLSearchParams) {
  for (const key of params.keys()) {
    if (!filters.has(key)) throw new RangeError("Use since, until, kind, slug, limit or offset.");
    if (params.getAll(key).length !== 1) throw new RangeError(`${key} may appear only once.`);
  }
  const since = params.get("since");
  const until = params.get("until");
  if (since !== null && !isIsoDate(since)) throw new RangeError("since must be a valid YYYY-MM-DD date.");
  if (until !== null && !isIsoDate(until)) throw new RangeError("until must be a valid YYYY-MM-DD date.");
  if (since && until && since > until) throw new RangeError("since must not be after until.");
  const kind = params.get("kind");
  if (kind !== null && !kinds.some(k => k === kind)) throw new RangeError("kind must be added or revised.");
  const { slug, limit, offset } = parseCatalogQuery(params);

  const matches = feed.changes.filter(change =>
    (!since || change.recordedOn >= since) && (!until || change.recordedOn <= until)
    && (!kind || change.kind === kind)
    && (!slug || change.linkedCharts.some(chart => chart.slug === slug)));
  const changes = matches.slice(offset, offset + limit);
  const nextOffset = offset + changes.length < matches.length ? offset + changes.length : null;
  function link(start: number) {
    const url = new URL(changesUrl);
    for (const [key, value] of params) url.searchParams.set(key, value);
    url.searchParams.set("offset", String(start));
    return url.href;
  }
  return {
    coverage: feed.coverage,
    scope: "Dated additions and logged revisions of currently public sources. Dates filter when JobsData recorded each event, inclusive. Titles and links reflect the current catalog. Some older records lack dates. Removals and unlogged edits are unavailable.",
    total: matches.length, count: changes.length, limit, offset, nextOffset, changes,
    links: { self: link(offset), next: nextOffset === null ? null : link(nextOffset), catalog: CATALOG_URL },
  };
}
