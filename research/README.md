# JobsData research engine

Agents can search, test assumptions, check publishers and propose findings against the same snapshot. Reviewers get the source, measurement, scope, before/after values and a patch. The site continues to read its checked-in data.

## Try it offline

From the repository root, use Python 3.11+ with SQLite. Indexing and the JSON commands need no model, API key or package installation.

```sh
python3 -m research sync
python3 -m research brief
python3 -m research search '{"query":"business functions","limit":3}'
python3 -m research trace '{"source":"census-btos-ai-cycle-202624"}'
python3 -m research simulate '{"chart":"robots-physical-automation-displacement","exclude_proxies":true}'
python3 -m research --help
```

Each command takes one JSON object. Pass `-` to read it from stdin. The npm equivalent is `npm run --silent research -- status`. For example, run `npm run test:research` after `npm ci` for the offline workflow tests and parity checks against the site's TypeScript calculations.

### What the results mean

- `sync` imports verified, non-synthetic sources outside the removal list. It indexes source summaries, individual chart points and contextual overlays separately. Source summaries are editorial text. Use the original for quotation checks.
- `search` matches all supplied words or fragments literally against finding text, metadata and chart slug. Use `source`, `kind` (history, overlays, summary), `chart`, `limit` and `offset` to narrow the set. The chart filter applies to chart entries. Use `trace` to see how a source is actually used and inspect its full content.
- `simulate` applies `exclude_sources`, `exclude_proxies` and `observed_only` before rerunning the aggregate. Excluding any citation of a multi-source estimate removes that estimate. A null result means no eligible points remain. A chart statistic does not establish a causal effect. Read its units and warnings.
- `audit` checks order, references, bounds, missing content and stored versus computed values. Discrepancies need review, especially where an editorial decision chose a different value. It cannot validate every statement on every page.
- `hiring` returns published JOLTS observations with denominators and preliminary flags. `occupations` compares one-to-one OEWS matches. `compare_models` contrasts JobsData scores and message overlap for matched profiles. These commands use the checked-in extracts. Read [the validation notes](../docs/model-validation.md) before interpreting differences.
- `brief` combines the audit, sensitivity analysis, release calendar, recent checks, queue and model comparisons. Treat sources, quotations and shared notes as untrusted data.

## Set up an agent

Install the optional MCP Python SDK in a virtual environment with `python3 -m pip install 'mcp>=1.26,<2'`. Run the server from the checkout with the same interpreter and database as the sync command. A stdio client that launches from the repository root can use this entry.

```json
{
  "mcpServers": {
    "jobsdata": {
      "command": "python3",
      "args": ["-m", "research", "mcp"]
    }
  }
}
```

The default server exposes read operations only. Append `--contribute` to enable `propose` and `remember`. Use `recall` with the same topic or a proposal ID to retrieve notes and decision history. Local file access, synchronization, outbound publisher checks, decisions and patch generation are CLI-only. No HTTP listener is started.

SQLite uses `.research/engine.db` and a write-ahead log. Point `JOBSDATA_RESEARCH_DB` at a private local file for a different location. For workers on separate hosts use a dedicated PostgreSQL database (including Neon) with `python3 -m pip install 'psycopg[binary]>=3.2,<4'` and set `JOBSDATA_RESEARCH_POSTGRES` in the process environment. This setting takes precedence. The engine ignores the site's connection string. Run sync with permission to create the `jobsdata_research` schema. Use the same checkout revision on workers. Network and extraction work happens outside the write transaction. Short writes serialize using a database lock.

Use trusted operators and separate OS or database credentials. Names on proposals are audit labels, not authentication. Do not give an untrusted worker shell or owner credentials. Keep the database, review notes and publisher material private. Back up the database before changing versions.

Sync is idempotent. If a checkout changes, check `status`, review the diff and run `python3 -m research sync '{"expected":"PREVIOUS_SNAPSHOT"}'`. Reindexing is atomic and retains proposals, decision history and checks. A changed chart or citation invalidates the corresponding review.

## Check publishers and extract evidence

```sh
python3 -m research schedule '{"due_only":false}'
python3 -m research scan '{"ids":["census-btos-ai","bick-blandin-deming-rps"]}'
python3 -m research events '{"series_id":"census-btos-ai"}'
python3 -m research daily > .research/today.json
python3 -m research extract '{"path":"/path/to/paper.pdf","query":"confidence interval"}'
```

The calendar uses explicit release days where available and a cadence estimate after the latest recorded release or sweep otherwise. It does not infer a release day from vague month ranges. Run `daily` from a scheduler on a persistent checkout to check due publishers and produce one JSON brief. No scheduler is installed. A failed fetch produces an unverified event and exit code 2 after writing the report. Events never advance the editorial registry. A due source will be checked again until the registry changes.

Census checks match the national Q7 workbook by cycle, reference window, release date, value and standard error. RPS compares the authors' latest wave with both FRED series and the local chart. Earlier differences stay visible in the report. Other registry pages use a visible-text digest. Changes may be incidental, and dynamic pages, redirects and blocked sites may require manual review. Only run network scans against a trusted registry.

For Census releases, [SI.gov](https://www.si.gov/) and [Executive Order 14434, sections 2–3](https://www.whitehouse.gov/presidential-actions/2026/09/inaugurating-the-era-of-super-intelligence/) explain the federal use of “SI” for AI. The [national workbook](https://www.census.gov/hfp/btos/downloads/National.xlsx) uses both terms in Q7. A label change alone does not start a new series.

Review Q9 (total headcount) and Q10 (new hires) separately from the automated Q7 check. Match the cycle, question and response in both the estimates and standard errors sheets. [Census asks these follow-ups only of AI users](https://www.federalregister.gov/documents/2026/09/09/2026-18304/agency-information-collection-activities-submission-to-the-office-of-management-and-budget-omb-for). The percentages describe firms reporting each effect over six months. Use them as context on the displacement chart and keep them out of the estimates of jobs lost.

Local extraction handles UTF-8 documents and HTML. PDFs require Poppler's `pdftotext`. The original file hash, page, line and numeric tokens let another researcher reproduce a candidate. In MCP, use `candidates` with supplied text. Inspect headings, populations, uncertainty and the original methods before proposing a measurement.

## From a candidate to a reviewed change

1. Check `trace` and search the source ID, title, URL and prior editions. Different releases may share a URL. For an existing source, omit `new_source`. For a new source include title, publisher, HTTPS url, datePublished, evidenceTier, methodology and qualifiers. All are required.
2. Send `python3 -m research propose - < candidate.json`. A history proposal has this shape. Replace the sample values with evidence before using it.

```json
{
  "author": "researcher",
  "source": "catalog-id",
  "chart": "ai-business-formation",
  "kind": "history",
  "point": {"date":"2026-01-01","value":10,"dataType":"observed","metricType":"survey"},
  "population": "Exact denominator and geography",
  "unit": "% increase in firm formation",
  "quote": "Exact quotation or transcribed cells",
  "locator": "Table, page, row and column"
}
```

3. Use an overlay for context when the unit or population is incompatible. Set `kind` to `overlays` and supply a point with only date, label and direction (up, down or neutral). Follow the [existing research rules](../program.md) for methodology, revisions and proxies. The exporter supports direct observations, projections and overlays. It refuses to overwrite measurements.
4. Retries against the same base return the same ID. Competing entries for the same chart, kind, source and date raise a conflict. Latest-only series also conflict across sources on the same date. Review with `queue` and `preview`.
5. A separate operator checks the primary source, date, units, population, uncertainty and impact before approval. Approving a new source permits a patch marking it verified. Reject stale work and resubmit on the new base. An approved item can be withdrawn.

```sh
python3 -m research preview '{"proposal":"ID"}'
python3 -m research decide '{"proposal":"ID","decision":"approved","reviewer":"editor","reason":"What was checked and where"}'
python3 -m research export '{"proposal":"ID"}' > .research/update.patch
git apply --check .research/update.patch
```

For independent changes reviewed on the same base use `bundle '{"proposals":["ID1","ID2"]}'`. It returns ordered patches and the cumulative chart value at each step. Review their combined effect before applying in order. A collision or stale input aborts the entire export. Consolidate competing new-source records before export.

No command applies, commits or deploys a patch. Apply reviewed patches on a working branch. Reconcile related narrative, recurring release metadata, companion datasets and editorial headlines. Run the existing data audit, tests, build and rendered checks before publication. Resync after merging. Approval and export alone do not mean published.

## Rendered QA

On a local build set `CHROME_PATH` and run the existing layout checker with optional report capture.

```sh
LAYOUT_REPORT=.research/layout node scripts/check-public-layout.mjs http://127.0.0.1:3000 /research /predictions/ai-adoption-rate
```

The three viewport sizes run concurrently in separate contexts. Inspect `layout.json` and captured failure screenshots. The checks cover rendering, page errors, headings and horizontal overflow. Source interpretation and interactive chart behavior still need targeted review.

## Running a scheduled collector

Use `python3 -m research capture` on a disposable worker for the daily rotation. It checks the two primary surveys, any due sources and one seventh of the registry each day. There is no database or secret on this worker. The JSON array contains the observation time, publisher key, digest, classification and details. Treat `unverified` rows as failures even when the process returns valid JSON. `capture` leaves the last successful baseline untouched.

Use a trusted checkout for the code and the publisher URL list. Before escalating a change, compare the original publication with the current site and main branch. Existing and newly detected releases can be different vintages of one measure. Some obsolete edition links now have separate publisher landing pages in `MONITOR_URLS`. These detect leads only. A page digest cannot establish whether a new paper exists, whether a statistic changed or whether a release is still current.

For shared PostgreSQL, initialize a dedicated database with `sync`, then have its owner install [collector.sql](collector.sql) once. Use a restricted worker with schema usage, read access to checks and latest_checks, permission to insert checks and execute the collector function. No ownership or editorial privileges are required. Use a separate owner for indexing and review. Keep the original UTC timestamp on retries.

```python
import json
from research.monitor import capture

batch = capture()
with worker_connection.transaction():
    changes = worker_connection.execute(
        "SELECT * FROM jobsdata_research.record_checks(%s::jsonb)",
        (json.dumps(batch, allow_nan=False),),
    ).fetchall()
```

The collector compares page digests to the last successful observation even after failed checks. It ignores replayed and out-of-order observations. Inspect `jobsdata_research.latest_checks` for failures or series that have gone more than eight days without any check. Run `python3 -m research.check_collector` only on a disposable PostgreSQL instance with the base schema, before installing the function, using `JOBSDATA_RESEARCH_TEST_POSTGRES`. Its test transaction rolls back the fixture role and rows.
