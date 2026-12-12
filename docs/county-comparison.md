# County automation comparison

JobsData estimates how many working residents are in occupations that a model flags for higher automation risk. To see how much the result depends on the model, we make a second calculation using OpenAI’s published national occupation classifications and employment weights. JobsData produced these local estimates. Neither calculation predicts layoffs or measures local AI adoption. The gap between two models is a sensitivity check. It cannot establish a confidence interval, an upper or lower bound, or which model is more accurate.

## Calculation

1. Start with the same [2020–24 Census ACS C24010](https://data.census.gov/table/ACSDT5Y2024.C24010) estimates of employed civilian residents age 16 and older that the main county map uses. Include commuters where they live. Sum the male and female entries for each occupation. Combine the 25 occupation rows for each sex into the map’s 21 comparable groups.
2. In each group, divide employment in occupations labeled “Jobs at higher automation risk” by employment in all occupations in that group. Use the 2024 employment weights in the [AI Jobs Transition Framework release](https://cdn.openai.com/signals/ai-job-transition-framework-data-download.zip). Group occupations by their two-digit SOC prefix, pooling health practitioners and support (29 and 31). Retain the combined Census groups for computer and math (15) and for arts, design, entertainment, sports and media (27). The primary map’s 24 display categories split these combined groups. Its integer allocation preserves each combined count. Recombine the counts before estimating the alternative. A combined rate describes the whole group and should never be attributed to one of its subgroups.
3. Multiply each group’s local resident count by that group’s national fraction. Add all 21 results and divide by all working residents in that county. The comparison assumes the national occupation mix within each group applies locally. Round only the final share to eight decimal places in fraction units. The local estimates may change because the national sources cover different occupations, group them differently, assign different labels and use different employment weights.
4. Repeat for the 50 states and D.C. combined. Puerto Rico’s 78 municipios have local values, but the U.S. benchmark excludes them. Weight residents equally. The national comparison is 18.47% of 161,297,155 working residents. Dividing flagged employment by total employment in the original occupation CSV gives 17.66%. The two populations and employment mixes differ.

For example, the U.S. weights for business and finance put 1,566,730 of 10,351,429 jobs in the flagged group (15.14%). Of Allegheny County’s 636,141 working residents, the ACS puts 52,187 in business and finance. That group contributes about 7,899 working residents to a modeled total of 122,255 (19.22%) across all occupations.

## Reproduction

Download the [OpenAI ZIP](https://cdn.openai.com/signals/ai-job-transition-framework-data-download.zip) and optionally the [Census summary file](https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-c24010.dat). Run the following from the project root with Python 3.10 or later.

```sh
python3 scripts/build_county_comparison.py --openai-file /path/to/ai-job-transition-framework-data-download.zip --acs-file /path/to/acsdt5y2024-c24010.dat
python3 scripts/build_county_comparison.py --check
python3 -m unittest scripts.test_build_county_comparison
```

The first command writes `src/data/risk/county-comparison.json`. It verifies the occupation CSV checksum and all 21 sets of weights. With `--acs-file`, it also verifies the Census checksum and compares all 3,222 local totals and occupation counts to the cached Census file. Omit that flag to use the checked-in ACS groups alone. Add `--check` to the first command to verify against the sources without writing. The second command runs offline, verifies the national group totals against a pinned fingerprint and recalculates every share. Revisit the classifications, crosswalk, data coverage and checksums when either release changes.

The JSON contains `countyShares` keyed by five-digit FIPS strings, `usShare`, and an array of national `groups` with occupation row counts, weights and matching category slugs. All shares run from 0 to 1. The ACS margin of error for total working residents does not describe model uncertainty.

## Sources and corrections

- U.S. Census Bureau, 2020–24 American Community Survey five-year estimates, table C24010.
- Aaron Chatterji, Thomas Cunningham, David J. Deming, Zoe Hitzig, Drew Johnston, Alex Martin Richmond, Christopher Ong, Carl Yan Shan and Kevin Wadman (2026). [OpenAI Signals v3.0](https://openai.com/signals/data-download/), AI Jobs Transition Framework occupation classifications, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). JobsData grouped occupations, applied national fractions to Census counts and corrected one malformed code.
- The June 1 occupation CSV contains 923 rows. The Mathematicians occupation code cell contains “Jobs that will reorganize.” We assigned the exact title to [15-2021.00](https://www.onetonline.org/link/summary/15-2021.00) and retained the published archetype “Jobs at higher automation risk” and weight of 2,220. Dropping this row changes every county share by less than 0.005 percentage points. The CSV sums to 152,091,614 jobs, four more than the ZIP’s README reports. We use the CSV weights as supplied.
