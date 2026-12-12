# Do the JobsData measures help explain labor market changes?

**12 December 2026 · Retrospective check, United States**

In the 2025 state comparison, adding either JobsData measure to a simple model of prior trends increased average error slightly for all four outcomes. Results changed across time periods. There is no consistent evidence here that the measures predict job losses. Use them to explore how work could change.

## What happened across states?

We left one state out, estimated the relationship using the other 50 jurisdictions, then checked the missing state's result against BLS data. We repeated this for all 50 states and D.C. The benchmark used the prior change in the same outcome. Each alternative added one JobsData measure. The table shows mean absolute errors for 2024 to 2025. Smaller is better.

| Change in annual value | Prior trend | Add automation share | Add five-factor index |
| --- | ---: | ---: | ---: |
| Hiring rate, percentage points | 0.1714 | 0.1732 | 0.1749 |
| Layoffs and discharges rate, percentage points | 0.1222 | 0.1230 | 0.1225 |
| Private weekly hours, hours | 0.2455 | 0.2479 | 0.2481 |
| Private hourly earnings growth, percentage points | 1.1127 | 1.1489 | 1.1300 |

For example, the benchmark missed the change in the layoffs and discharges rate by about 0.12 percentage points on average. Adding the automation share barely changed that error. BLS publishes those rates to one decimal place. Extra digits show the calculation and do not establish statistical significance.

- The automation share uses jobs directly matched to scored occupations. The May 2025 state files cover 121.5 million of 155.5 million workplace jobs this way. The index also includes eligible unmatched occupations using national averages for their two-digit occupation group. The displayed index had little variation. **43 of 51 jurisdictions scored 53 out of 100.**
- All regressions use ordinary least squares with an intercept. For the main comparison, the prior trend is the 2023 to 2024 change. Each state gets equal weight. Both model fitting and centering exclude the held-out state. Other states' 2025 outcomes enter the fit, and the model uses inputs known after 2025. This tests geographic generalization retrospectively. It cannot establish future accuracy, individual or county risk, or whether AI caused any change.
- Holding out entire [Census divisions](https://www2.census.gov/geo/pdfs/maps-data/maps/reference/us_regdiv.pdf) also gave higher error for the automation share on all four outcomes. The index reduced earnings error by 0.15% in this check. In 2023 to 2024, both measures reduced earnings error in the state test.
- We also compared January to September 2026 with the same months in 2025, using 2024 to 2025 as the prior trend. Adding the share reduced weekly hours error by 4.3% and increased earnings error by 7.6%. The index reduced hours error by 0.3% and increased earnings error by 8.3%. This separate check uses simple nine-month means, excludes preliminary October estimates and covers only private payrolls. State hiring and layoffs data were available through 2025.
- States share common economic shocks. These outcomes use overlapping data sources and populations. The differences are descriptive and the tests do not count as independent replications. No weights were fitted to improve the JobsData scores.

[Full results](model-validation-results.csv) include the error in each measure's units, percent reduction in error relative to the benchmark (negative means worse), number of jurisdictions with lower error and descriptive slopes from the full sample. The slopes give the change per additional percentage point of automation share or index point, holding the prior change constant.

## What happened in individual occupations?

We also checked two national BLS snapshots, May 2022 and May 2025. We held out one job title at a time. The benchmark used the average percent change among other titles in the same broad occupational family. The alternatives added either the binary automation classification or the five-factor index, using a common slope across families and a separate intercept in each. Errors below are percentage points of total change, equally weighted across titles.

| Outcome | Titles | Family average | Add flag | Add index |
| --- | ---: | ---: | ---: | ---: |
| Employment | 234 | 10.01 | 10.05 | 10.05 |
| Median annual wage | 232 | 4.74 | 4.76 | 4.80 |

Neither addition reduced average error across titles. Weighting the same errors by 2022 employment gave small improvements for the index, from 8.02 to 8.00 for jobs and 4.96 to 4.93 for wages. **The wage comparison is circular.** The 2025 median wage is also a model input. Neither comparison is a prospective test.

We retained profiles linked to a single detailed occupation code, with a matching O*NET code and the same official title across both files. Of 243 single-code profiles, seven lacked scores and one lacked a matching detailed estimate. One occupation had no family peer. Actors and musicians lacked annual medians. The employment sample covers 63.0 million 2025 payroll jobs in 21 two-digit occupation families. Results cannot automatically extend to broader profiles or the self-employed.

[BLS cautions against comparing OEWS estimates over time](https://www.bls.gov/oes/oes_ques.htm#qf1). The two releases use separate three-year survey windows, the same SOC vintage and the MB3 method. Wage processing, sampling, the pandemic and changes in industry mix can still affect comparisons. Employment differences measure net changes in jobs. They cannot tell us how many workers were laid off.

[Occupation inputs](model-validation-occupations.csv) · [Results and employment sensitivity](model-validation-occupation-results.csv)

## Forward test fixed on 12 December 2026

We saved [experimental comparison values](model-validation-forward.csv) now for calendar 2027 versus 2026, the first full year after this check. The primary test is whether adding the automation share lowers mean absolute error in the change in the state layoffs and discharges rate. We will also report the index and all other outcomes, including adverse results. A win on one comparison alone cannot demonstrate general predictive value.

The benchmark and alternatives were fitted on the 2024 to 2025 changes with a two-year lag, using the 2022 to 2023 changes as prior trends. The stored values use those same coefficients and the observed 2024 to 2025 changes as lagged inputs. The extra lag keeps all inputs observable at the time of the test design. The values are changes in rates, hours or earnings growth. They are unsuitable for individual career decisions.

After BLS publishes 2027 annual state JOLTS data, expected in 2028, archive that release and the concurrent annual CES file. Use both years from the same release of each survey. Document revisions or missing observations. Score the original file without refitting and report all error differences. If data definitions change, document the break before making comparisons. Retain this version when testing later model revisions.

## Sources and reproduction

- [State model inputs](model-validation-state.csv) come from the [JobsData state model](../src/data/risk/state-risk.json) and [May 2025 OEWS workplace data](https://www.bls.gov/oes/special-requests/oesm25st.zip). The county map measures employed residents instead. There is no county-level validation in these checks.
- [State outcomes](model-validation-bls.csv) were retrieved 12 December 2026. [BLS annual state JOLTS, July 22, 2026](https://www.bls.gov/news.release/archives/jltst_07222026.htm), tables 14 and 20, gives average monthly hires and layoffs/discharges rates for total nonfarm jobs. Each rate divides twelve months of events by twelve months of payroll employment and multiplies by 100. These are unadjusted series.
- [BLS state payroll survey](https://www.bls.gov/sae/) via the [BLS API](https://www.bls.gov/developers/). The [series codes](https://download.bls.gov/pub/time.series/sm/sm.txt) concatenate SMU, state FIPS, statewide 00000, total private 05000000 and 02 for weekly hours or 03 for hourly earnings. Use annual M13 or separate January to September means of M01–M09. Earnings growth is the percent change in nominal dollars. All other state outcomes use differences in levels.
- [May 2022](https://www.bls.gov/oes/special-requests/oesm22nat.zip) and [May 2025](https://www.bls.gov/oes/special-requests/oesm25nat.zip) national OEWS files use detailed cross-industry entries, total employment and median annual wages in nominal dollars.

Run from the project root using Python 3.10 or later. Both offline checks recompute results and verify them against the saved versions.

```sh
python3 scripts/validate_state_outcomes.py
python3 scripts/validate_occupation_outcomes.py
```

To fetch a separate BLS snapshot or test later scores, use new directories. The occupation extraction needs openpyxl and both linked national ZIPs in the same folder. The script checks their SHA-256 hashes. BLS may revise the state series. Keep the original CSV for exact replication.

```sh
python3 scripts/validate_state_outcomes.py --source-dir /tmp/new-bls
python3 scripts/validate_state_outcomes.py --candidate-dir /tmp/new-model
python3 scripts/validate_occupation_outcomes.py --extract /path/to/oews
```

For grading only after the 2027 annual release, prepare 102 rows with columns `state,year,hires,layoffs,hours,earnings`, using postal abbreviations and the same units as the state outcomes file.

```sh
python3 scripts/validate_state_outcomes.py --grade /path/to/annual-2026-2027.csv
```
