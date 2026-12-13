# JobsData public evidence review · December 13, 2026

This pass covers the public site, chart definitions, underlying source catalog and exported records. It compares selected central claims with primary publications and checks consistency across the full catalog. It does not independently replicate every study or validate individual assessment reports.

## Reading the numbers

- [Census BTOS](https://www.census.gov/hfp/btos/downloads/National.xlsx) question 7 asks employers about use in any business function. The comparable chart starts with cycle 202524. The broader wording began during collection on November 17, 2025 and describes the preceding two weeks. Keep collection, reference and publication dates distinct. The chart matches 27 cycles through 202624. Older question wording stays in the archive. Standard errors are in percentage points.
- The worker chart uses the [work series](https://fred.stlouisfed.org/data/RPSGENAIUSAGESHAREWORK) and [overall series](https://fred.stlouisfed.org/data/RPSGENAIUSAGESHAREALL) from the Real-Time Population Survey. The denominator for work is employed adults ages 18–64. The overall measure includes adults without jobs. Verify both series when refreshing the nine quarterly pairs through Q3 2026.
- The composition view uses employment and shares from [CPS Table 11](https://www.bls.gov/cps/cpsaat11.htm) for the same 22 groups. The total is 163,493 thousand people. The 2025 average excludes October. Group percentages are rounded at publication. The cost score is a JobsData scenario. The payroll overview uses different coverage.
- The [May 2022](https://www.bls.gov/news.release/archives/cpi_06102022.htm) and [May 2025](https://www.bls.gov/news.release/archives/cpi_06112025.htm) CPI-U all-items indexes are 292.296 and 321.465. Multiply the older wage by 321.465 / 292.296 before rounding. The toggle appears for 592 of 605 detailed occupation rows. Actors, announcers, dancers and choreographers, and musicians and singers have hourly Handbook medians. Keep the model’s assumed hours out of salary comparisons.
- The [Stanford and ADP release](https://digitaleconomy.stanford.edu/app/uploads/2026/11/AIEI_MU_Nov26.pdf) and the saved November 21 weekly comparison supply the homepage. Move the comparison and citation together. Three selected year-over-year readings for ages 22–25 are descriptive, with no causal attribution.

## Catalog and series

The 850 public entries include 753 cited on at least one chart. Repeated findings can share a URL. There are 750 distinct nonempty URLs, one restricted entry without a public URL and 838 detailed research notes. Thirteen retired records remain in the internal archive for traceability. Check dates and source tiers in both places when replacing a chart citation. The source drift test pins the allowed alternative links.

The public API has four comparable series as of this review. They cover employer use, employed adults’ use, earnings call mentions with a consistent denominator, and successive forecasts of designer employment. The fourth is a forecast. For the other 16 charts, read the separate findings. The v1 aggregate remains for existing clients with an archive flag. See [the API notes](../public/research-api.md).

The 46 recurring sources have separate review and publication dates. An older release can have a recent check. Spot-check the linked issue and never set a sweep date simply because a build finished. The reading index for Work in 2046 and the original December 12 PDF represent different snapshots. Leave the PDF dated.

## Reproducing the checks

Use the project lockfile and Python 3.10 or later. The county reader uses strict zip. Run the build before checking the public API. Put the Census national workbook outside the repository.

```sh
npm ci
npx vitest run
npx tsc --noEmit --incremental false
python3 -m unittest discover -s scripts -p 'test_*.py'
python3 scripts/check-btos.py /path/to/National.xlsx
npm run build
npm run start -- --hostname 127.0.0.1 --port 3187
```

In another terminal with CHROME_PATH pointing to Chrome or Chromium, run the following.

```sh
python3 scripts/check-public-exports.py http://127.0.0.1:3187
node scripts/check-public-layout.mjs http://127.0.0.1:3187
```

The workbook check is expected to flag a newly published cycle until it is reconciled. When the library changes, rerun the reading index generator and inspect the CSV and summary before committing.

## Remaining editorial work

- Search covers the public library. Topic, geography and evidence-type filters cover 110 tagged entries. Review the remaining records individually before adding those tags.
- The public pricing disclosures reflect the dates in the two catalog files. Vendor pricing still needs a fresh check. The separate compiled tool knowledge base flagged all 41 records as stale.
- The news feed checks provenance, date and keywords. Headlines are unreviewed leads. A title can miss the keyword filter or pass it without being useful.
- Browser checks used Chromium with reduced motion. Signed-in, private report, email, live AI, payment and administrative workflows were outside this review.
