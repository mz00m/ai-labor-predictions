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
