# Research changes and batch review

## Read catalog updates

[Changes since December 24, 2026](https://jobsdata.ai/api/v1/research/changes?since=2026-12-24) returns dated additions and explicitly logged revisions for sources that are public today. A paper can be published, revised and added to JobsData on different days. A chart link identifies where that source is cited. It does not imply a new data point or a change in a forecast.

```sh
curl -fsS 'https://jobsdata.ai/api/v1/research/changes?since=2026-12-25&until=2026-12-25&kind=revised'
```

The JSON endpoint accepts GET, HEAD and OPTIONS. It requires no API key. Unsupported filters and invalid dates return HTTP 400.

| Optional filter | Meaning |
|---|---|
| `since`, `until` | Inclusive `YYYY-MM-DD` window on `recordedOn`, the catalog action date |
| `kind` | `added` or `revised` |
| `slug` | One currently linked chart, such as `early-career-employment-decline` |
| `limit`, `offset` | 1–1,000 results per page, default 50, starting at offset 0 |

Read `changes` newest first. Follow `links.next` until null or use the HTTP Link header. Each row includes a source ID, the publisher link, the current catalog entry and related charts. `published` is the publication date in the current registry. For revisions, `revisedOn` dates the publisher's revision and `priorCatalogDate` preserves the previous entry's publication date.

Poll with the last processed day included. Deduplicate on `(id, kind, recordedOn, revisedOn)`. Save a checkpoint only after finishing the pages. The list can change during pagination. If the catalog changes while reading, repeat the window. For a full reconciliation, periodically compare the [source catalog](https://jobsdata.ai/api/v1/research/sources) with your stored snapshot. The feed omits removed records, edits without ledger entries and additions without a full date. Global `coverage` counts missing catalog dates before filters. An empty result establishes only that no recorded event matched.

## Record a revision

Keep `dateAdded` on the source unchanged. Append to the source ID's array in [source-content-revisions.json](../src/data/source-content-revisions.json). Preserve the superseded edition, prior excerpt and `priorCatalogDate`. Use `revisedOn` for the manuscript revision and `recordedOn` for the day JobsData recorded it. For historical backfills, verify the first main-branch commit in UTC. The two original entries were [Chen and Stratton, December 23](https://github.com/mz00m/ai-labor-predictions/commit/f13c3ae8faae8ef2748829b337d93d921dfd000d) and [Bick, Blandin and Deming, December 25](https://github.com/mz00m/ai-labor-predictions/commit/4cf94cfeec3c3a30c704a187a5fb8a2cd21200d9). If the day is unknown, omit the field. The feed excludes undated events and never exports the prior excerpt.

## Compare research batches offline

Run from the project root with installed dependencies. The command reads local JSON and writes a report to standard output. It makes no publisher requests, database writes or editorial decisions.

```sh
node --import tsx scripts/research-triage.ts --as-of 2026-12-25
node --import tsx scripts/research-triage.ts --as-of 2026-12-25 first.json second.json
```

The first form reports recurring sources due under the site's review schedule and orders charts by distinct source IDs in observed, non-proxy history. It excludes projected metrics and contextual overlays. A count of zero can reflect chart design. The optional reference date defaults to today in UTC and applies to review cadence using the current checkout. Historical dates do not reconstruct older checkouts.

Each batch file is a JSON array. Each candidate requires a nonempty `title` and an HTTP(S) `url` without embedded credentials. Optional fields are `id`, `doi`, `datePublished` and `claim`. Supply only the known publication precision (year, month or day). The following fictional input illustrates the format.

```json
[
  {
    "title": "Example workforce survey",
    "url": "https://example.org/survey",
    "datePublished": "2026-08",
    "claim": {
      "metric": "Employment rate",
      "unit": "percentage points",
      "population": "Ages 22–29",
      "geography": "United States",
      "period": "2025",
      "baseline": "2019",
      "design": "Household survey",
      "change": -1.2
    }
  }
]
```

- `review` uses one-based batch and row numbers. Matches include the reasons for overlap with other submissions and published entries. Review separate vintages, shared landing pages and alternate working-paper editions manually. A missing match does not prove novelty.
- `oppositeSigns` groups submitted nonzero changes only when all seven text fields agree after case, whitespace and Unicode normalization. Include the denominator and comparison in those fields. Check uncertainty, independence, methods and revisions before drawing a conclusion. Opposite signs alone cannot establish that findings conflict.

Run the focused regression checks with `node_modules/.bin/vitest run src/lib/research-changes.test.ts scripts/research-triage.test.ts`.
