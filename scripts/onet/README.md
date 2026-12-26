# How JobsData links occupations and work activities

The Bureau of Labor Statistics (BLS) assigns each line in its employment matrix to an Occupational Outlook Handbook article when one exists. JobsData uses that exact link for each profile. This replaces approximate title matching. The links also connect state and metro employment to the same profiles.

## Sources and checks

1. Download the 2025–35 edition of [BLS Table 1.2](https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm) as `db/onet/detailed.html`. Save the original HTML source.
2. Download the [BLS exposure and employment workbook](https://www.bls.gov/emp/ind-occ-matrix/ai-exposure-categories.xlsx) as `db/onet/ai-exposure-categories.xlsx`. The [BLS methodology](https://www.bls.gov/emp/publications/ai-exposure-categories.htm) describes these relative exposure categories. The SHA-256 of the workbook used here is `1d5daf9a5faa3792f6e06343d9c1058b1994acfa9bd3a68b003651be7a75a19b`.
3. Extract `Occupation Data.txt`, `Work Activities.txt` and `Task Statements.txt` from [O*NET 31.0](https://www.onetcenter.org/dl_files/database/db_31_0_text.zip) directly into `db/onet/`. Keep the original line endings. The script verifies all three hashes.
4. Use the checked-in `src/data/karpathy-jobs.json` for the Jobs profile list, employment, wages and model-generated technical exposure. These technical exposure values come from [Karpathy's Jobs dataset](https://github.com/karpathy/jobs), separate from the BLS labels.

Use Python 3 with openpyxl and the project's installed Node dependencies. From the repository root, run these checks to reproduce the published inputs without modifying them.

```sh
python3 scripts/join-bls-ai-exposure.py db/onet/ai-exposure-categories.xlsx --check
node --import tsx scripts/enrich-occupations.ts --check
npx vitest run scripts/onet/occupation-match.test.ts
```

To publish a reviewed update to the local data files, replace `--check` with `--apply` in the Python command, then omit `--check` from the Node command. Run `npm run build:risk` and rebuild dependent regional data before deployment. A new release requires reviewing the input versions, record counts, tests and activity mappings.

## What the crosswalk covers

The loader requires the titles, detailed codes and employment in the two BLS sources to agree for all 831 line items. It skips summary rows and rejects duplicate or ambiguous links. Exactly 605 lines have a direct Handbook URL matching one of the 341 civilian profiles. The checked-in `src/data/bls-occupation-crosswalk.json` records their codes, titles, employment and exposure categories. National matrix lines total 143,816,100 covered jobs. The profile totals differ by 100 jobs because the sources round separately. The script checks every profile against its linked lines to within 200 jobs, the largest observed difference. The military profile has no civilian matrix entry.

A profile carries a BLS exposure category only when all its lines agree. Of the 341 civilian profiles, 291 meet that test. The other 50 cover jobs assigned different categories. The BLS label describes relative exposure and cannot establish the probability of a layoff.

## How a profile gets its activities

Each matrix line can contribute the O*NET occupation with the same six-digit code and suffix `.00`. Specialized occupations or child occupations of combined BLS codes lack independent matrix weights. The generator leaves those lines uncovered. For example, BLS 25-9045 combines teaching assistants across several O*NET occupations. The profile retains its BLS information while the activity score is withheld.

For a profile with several rated lines, each activity is the mean importance rating weighted by the 2025 BLS employment of those lines. Only activities with a usable rating across every contributing line enter the mean. Entries flagged “Recommend Suppress” are excluded. The share of linked employment represented by usable O*NET occupations appears in `onetCoverage`. The field `blsCodes` lists all linked BLS lines and `onetCodes` lists the O*NET occupations used in the estimate. Single-code fields and individual task statements are left empty for blends.

JobsData requires at least 50% employment coverage for a score. This is an editorial safeguard. It cannot establish that the covered lines represent the rest of the group. With these inputs, 311 profiles have complete employment coverage, 18 have partial coverage at or above the threshold, and 12 civilian profiles plus military careers have no activity score. Of the 329 rated profiles, 91 use more than one O*NET occupation.

O*NET 31.0 includes activity records from many years. The 557 occupations contributing ratings have activity records dated from 2004 through 2026. For 157 of them, the records predate 2020. A verified code match cannot establish that the ratings reflect how work has changed since then.

The eight categories sum activity importance across all available work activities. The top 15 activities also appear separately for the task breakdown. Importance ratings describe how central an activity is to a job. They do not measure hours worked. The mapping assigns drafting (4.A.3.b.2) to specialized technical work and documenting information (4.A.3.b.6) to information processing.

This material incorporates the [O*NET 31.0 Database](https://www.onetcenter.org/database.html) by the U.S. Department of Labor, Employment and Training Administration, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). JobsData links occupations, weights and groups ratings, and selects activity and task examples. The Department of Labor has not approved, endorsed or tested these modifications.

## Finding an individual occupation

The search uses 831 line items in the BLS 2025–35 National Employment Matrix. Of these, 605 link to a civilian JobsData profile. The other 226 have their own BLS pages under `/jobs/role/<code>`. A grouped profile accepts a validated `role` code, with `specialty` for narrower O*NET work examples. A specialty has the parent occupation’s national figures. Search never creates an automation rating or sends a search term with the link. The 342 existing profile identifiers remain the scope of the map, exposure and scorecard filters.

To reproduce the lookup and detail records from the repository root, save each of the following files in one scratch directory using the original filename.

- [BLS occupational projections and worker characteristics](https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm), Table 1.2, 2025–35. The saved HTML filename is `occupational-projections-and-characteristics.htm`.
- National Occupational Employment and Wage Statistics, [May 2022](https://www.bls.gov/oes/special-requests/oesm22nat.zip) and [May 2025](https://www.bls.gov/oes/special-requests/oesm25nat.zip).
- The [BLS employment and exposure workbook](https://www.bls.gov/emp/ind-occ-matrix/ai-exposure-categories.xlsx) and [BLS O*NET matrix crosswalk](https://www.bls.gov/emp/classifications-crosswalks/nem-onet-to-soc-crosswalk.xlsx). Use the exact 996-code bridge. Cutting off the O*NET suffix loses aggregate occupations.
- [O*NET® 31.0 text database](https://www.onetcenter.org/dl_files/database/db_31_0_text.zip), August 2026, and the [Spanish 2019 taxonomy](https://www.onetcenter.org/dl_files/2019/spanish_taxonomy.zip) and [Spanish lay titles](https://www.onetcenter.org/dl_files/2010/spanish_laytitles.zip) published in November 2020 and March 2013. A translation must match a current English title and O*NET code. These are search suggestions only. Neither Spanish file supplies labor-market measures.

With Python 3.11+, lxml and openpyxl, run the following commands. The second command also accepts `--check` to compare the search records against the source files without writing.

```sh
python3 scripts/build_job_trends.py /path/to/inputs
python3 scripts/onet/build-job-titles.py /path/to/inputs
npx vitest run src/lib/job-*.test.ts
```

The annual pay field is the published employee median. When BLS publishes only an hourly figure, retain the hourly unit. Missing estimates stay null. Published changes can differ from the difference of rounded endpoints. A zero in the annual openings column rounds to zero in thousands at one decimal place. Show fewer than 100.

The occupation view displays the first two published Core task statements in file order when available. The separate task finder searches all Core statements. It returns at most one matching statement per O*NET code and preserves the source date. A missing match is inconclusive. Related comparisons take up to three Primary-Short links in O*NET order, skipping the same BLS line and repeats of another line. They show figures for each parent occupation and link to the selected specialty. No numeric task rating is inferred from a statement.

The titles, translations, task statements and related occupations adapt data from the U.S. Department of Labor, Employment and Training Administration, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The department has not reviewed or endorsed these changes. The editorial hints are for discovery. Only the official code bridge links the data.

## Occupation reading guides

The newsroom selects one or two articles for a task or a working environment. The selection says nothing about the reading habits of people in an occupation. A trade publisher may be carrying a supplier's account. Identify whose evidence it is, state where and when the example applies and keep an explicit limit alongside it.

* `career-readings.json` holds the credited link, date, type of evidence, finding and limit for each reading. Use the date readers see at the publisher. Preserve month or issue precision, mark updates and distinguish an “as of” date from publication. Link the underlying study or announcement separately where available. Keep links to pieces that informed the selection, including [the robotics research](https://www.anthropic.com/research/what-work-can-robots-do) for records marked `lead: "robotics"`. Compare a deployment with its announcement, seek contrary evidence and verify measured outcomes against the original tables. Never translate units of equipment or transactions into people.
* `career-questions.json` pairs a workplace question with reading IDs for each BLS occupation. An exact O*NET code can replace this selection for a particular specialty. Changing specialties leaves the BLS population intact. A question is an invitation to investigate. Check that it makes sense for the role and does not assume an effect.
* The [Economic Innovation Group](https://agglomerations.eig.org/p/ten-facts-about-the-job-market-for) and [Econvitals](https://econvitals.org/posts/2026-12-10-ai-and-jobs-so-far/) pieces linked on the directory explain the motivation for comparing individual reports with wider labor data. The guides do not change JobsData forecasts or exposure scores.

### Reproduce the public data

Use Python 3.11 or newer with openpyxl and lxml. Save the original [employment matrix](https://www.bls.gov/emp/ind-occ-matrix/matrix.xlsx), [industry coverage](https://www.bls.gov/emp/classifications-crosswalks/nem-industry-coverage.xlsx), [occupation workbook](https://www.bls.gov/emp/ind-occ-matrix/occupation.xlsx) and [O*NET archive](https://www.onetcenter.org/dl_files/database/db_31_0_text.zip) under their original filenames. Keep the ZIP intact. The generator checks hashes before reading the files. The BLS download URLs can change editions.

For each distinct Handbook URL in the [occupation crosswalk](https://www.bls.gov/emp/classifications-crosswalks/nem-onet-to-soc-crosswalk.xlsx), keep the HTML under `handbook/<category>/<slug>.htm` using the path after `/ooh/`. For the association links, save the HTML of each [O*NET summary](https://www.onetonline.org/link/summary/29-1141.00) under `summaries/<O*NET code>.gz` with gzip compression. These are offline checks against the December 26, 2026 snapshot. A later page may have changed. Respect the publishers’ access limits. Keep input files outside the site.

```sh
python3 scripts/onet/build-career-context.py /path/to/inputs --check
python3 scripts/onet/build-handbook.py /path/to/inputs/handbook --check
python3 scripts/onet/build-directories.py /path/to/inputs/summaries --check
npx vitest run src/lib/career-context.test.ts
```

Omit `--check` to regenerate after reviewing source changes. Keep the source files from the same edition together.

* **Sectors.** For each 2025–35 line item, check the national total against the occupation series. Use level 2 industries plus self-employment across industries (TE1100). Take up to three reported categories by 2025 jobs, breaking ties by published share and then source row. Multiply thousands by 1,000. Read the occupation's distribution from column I and projected jobs from J. Rounded zero shares on positive levels display as less than 0.1%. Projected levels rounded to zero display as fewer than 100 jobs.
* **Staffing.** Table 1.12 describes projected changes in an occupation's share of an industry's workforce. This reverses the denominator in the sector table. Combine identical explanations within a code, preserving all contributing industries and row numbers. Missing commentary cannot establish a direction.
* **Handbook.** Verify both employment levels for every linked code in the Job Outlook table. Retain the Employment paragraphs and modification date. Omit a leading direction to consult the group table. A group description can cover occupations whose projections differ in sign. Link to the full profile. Preserve the existing JobsData slugs even when the current BLS crosswalk adds a profile.
* **Skills.** The skill excerpts adapt [O*NET 31.0](https://www.onetcenter.org/database.html) from the U.S. Department of Labor, Employment and Training Administration under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The department has not reviewed or endorsed these changes. Select the highest published mean importance rating among 25 transferable skills, preserving all ties, published 95% intervals, element IDs and the [month O*NET updated the data](https://www.onetcenter.org/dictionary/31.0/excel/transferable_skills.html). The dates can differ from those on the task statements. Missing ratings stay absent. This describes the work and cannot establish hiring demand.
* **Directories.** Verify each code and title before including a link to the professional associations section of its O*NET page. Include only pages with at least one listed organization. A missing link makes no claim about the existence of a professional association.
