# JobsData research catalog API

GET https://jobsdata.ai/api/v1/research/sources

This read-only, versioned catalog mirrors curated public research entries. It intentionally excludes removed, synthetic, and unverified entries. It includes studies as well as official statistics, reports and commentary. Catalog inclusion is not an assessment that a source is peer reviewed, representative, or causal. The older /api/research is a live discovery feed, not the catalog.

## Query options
- q: Case-insensitive search across titles, publishers, known authors/identifiers and the indexed text. Every whitespace-separated term must occur; maximum 200 characters.
- tier: Evidence tiers 1–4, comma-separated, e.g. tier=1,2. Tiers are JobsData's labels, not publisher attributes. See https://jobsdata.ai/methodology.
- topic: Curated outcome or subject: hiring (including separations), job-search, postings, employment, pay, adoption (including spending), tasks, firms (formation and performance), skills (education/training), policy, capabilities (including costs), or context.
- geography: Geography of the evidence, not publisher location: us, ca, uk, jp, au, ch, kr, br, cn, sg, dk, eu, international, ar, de, it, ke, nl, no, ph, pk, se, none, unknown. `international` indicates multiple-country evidence including worldwide samples; `none` means no geographic scope (for example a conceptual model); `unknown` means the available evidence does not establish the location. `eu` is the existing Europe label. The us filter does not include multi-country entries.
- method: observed (measured data and experiments), postings (job ads), survey (reported use or intent), modeled (estimates or projections), mixed, announcements (plans or announced cuts, not actual job flows), qualitative, review (synthesis), commentary (including guidance), theory, or unknown. Observed does not imply causal or nationally representative.
- from, to: Inclusive catalog publication dates (YYYY-MM-DD); entries recorded only to the month or year match when that period overlaps the filter.
- slug: Limit to works associated with one research-chart slug, e.g. early-career-employment-decline. Association does not mean all work findings are plotted; charts may differ by series, evidence and edition.
- id: One exact, stable catalog entry ID. Unknown or excluded IDs return 404.
- limit: Page size, 1–1000; defaults to 50.
- offset: Starts at 0. Pages sort by catalog publication date newest first (unknown dates last), then stable ID.
- format: json (default), csv or csl-json. All formats have the same filters and pagination.

Topic, geography and method combine with AND. Every public catalog record has an explicit classification; unknown details are labeled rather than guessed. Topics describe the subject, not necessarily measured outcomes: combine with method to distinguish announcements, surveys, modeled scenarios and observed data. Tags describe the available source evidence; classification does not certify that a source's conclusions are correct. JSON exposes reviewed facets; CSV has corresponding columns. CSL-JSON uses the same filters and keeps citation-only fields.

Malformed options return 400. An empty filtered list is 200 with zero matches. JSON returns sources, total, count, offset, limit, nextOffset and links.next. For CSV and CSL-JSON, inspect the X-Total-Count and Link: rel="next" headers. X-Catalog-Version and X-Catalog-Updated are returned for every format. These reflect the catalog, not any upstream real-time refresh.

## Examples
- Early-career search: https://jobsdata.ai/api/v1/research/sources?q=early%20career&tier=1,2&limit=20
- U.S. observed hiring sources published since 2024: https://jobsdata.ai/api/v1/research/sources?topic=hiring&geography=us&method=observed&from=2024-01-01
- Exact entry: https://jobsdata.ai/api/v1/research/sources?id=nber-llm-small-effects-2025
- Export catalog rows: https://jobsdata.ai/api/v1/research/sources?format=csv&limit=1000
- Export citations: https://jobsdata.ai/api/v1/research/sources?format=csl-json&limit=1000

## Reading and citing an entry
- title, publisher, published and addedToCatalog are catalog metadata. Citation may carry a publisher-checked title, publisher and publication date that differ from JobsData labels, e.g. when an upstream working paper has been renamed or a local label describes a single metric. Dates may have only year or month precision.
- sourceUrl points to the original link recorded in the catalog, when available. Some sites have access restrictions. The API does not proxy articles or offer the rights to redistribute them.
- Authors, publication type and identifiers are returned only when known. A DOI from a DOI link or verified publisher metadata is included. Working-paper/preprint labels can come from a recognized NBER/arXiv record; missing fields are empty rather than guessed. CSL-JSON uses a generic item type when no publication type is recorded. Review the source's current record before submitting a bibliography, especially if the authors are absent or you need a specific edition.
- provenance links back to the record and associated JobsData chart pages. bibliographySource identifies the authority for curated citation fields. An entry's primary link and verified citation metadata identify the work to cite, not whether it supports every associated chart claim.
- An upstream study may appear in more than one entry because it contributes multiple measurements, editions, or editorial contexts. Check shared DOI, repository ID or URL before counting studies. A catalog match is a starting point, not a causal conclusion.
- CSV neutralizes formula-like cells for spreadsheets. Use JSON when you need exact raw metadata strings.

When writing a paper, cite the original work. Also attribute JobsData.ai when using its catalog or chart curation. JobsData is an independent project.

## Read changes since a date

Use [the change feed](https://jobsdata.ai/api/v1/research/changes?since=2026-12-25) for additions and logged revisions to currently public sources. Optional filters include `since` and `until` (inclusive YYYY-MM-DD catalog dates), `kind` (`added` or `revised`) and `slug` (chart). Use `limit`, `offset` and the returned `links.next` for pages. Read `coverage` for gaps.

A publisher may revise a paper before JobsData records the change. Compare `revisedOn` with `recordedOn`. Keep the last day in your next query and deduplicate on source ID, kind and dates. A missing event cannot establish that a study was unchanged. Undated additions, unlogged edits and removals are outside the feed.

## Check employment claims

The [reality check dataset](https://jobsdata.ai/api/v1/reality-check) supplies the values behind [the interactive chart](https://jobsdata.ai/reality-check). Group estimates are population shares in percent. Changes and their contributions use percentage points. A person can appear in more than one month. Exposure is a separate occupational score for employed young adults only. Each national indicator has its own reference period, source and limits. Do not sum the indicators or interpret them as AI-attributable losses.
