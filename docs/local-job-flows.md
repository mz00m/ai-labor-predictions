# Job gains, hiring and new firms on the risk map

A workplace starts July with 100 jobs and ends September with 95. It contributes five jobs to the area's gross losses, even if all five people left voluntarily and their jobs stayed vacant. If another workplace grows from 100 to 108 jobs, it contributes eight gains. Together those workplaces added three jobs on net.

The map uses U.S. Census Bureau [Quarterly Workforce Indicators (QWI), release R2026Q4](https://lehd.ces.census.gov/data/qwi/R2026Q4/). The estimates describe **jobs at workplaces in the selected area**. The occupation mix elsewhere on the map describes **employed residents**. Commuting, multiple jobholding and different coverage mean the two populations differ. Dividing these losses by the number of residents or assigning them to occupations based on resident shares would be misleading.

## What the estimates mean

- **Gross losses** count employment decreases at shrinking workplaces. **Gross gains** count increases at growing workplaces. A replacement hire can leave the job count unchanged. A temporary contraction that fully reverses before quarter end can also leave it unchanged.
- **Net change** equals displayed gains minus displayed losses. Census publishes a separate net estimate. Independent rounding can create a difference of one job, which the builder checks.
- **Loss rate** is gross losses per 100 jobs, using the average of beginning and ending employment. The gain rate uses the same denominator. Both use jobs within the same geography and quarter. Small places can have volatile rates.
- These estimates have no field for cause. They cannot tell us how many workers were laid off, whether a position vanished permanently, or how many jobs changed because of AI. They do not feed into the occupation model.

QWI uses unemployment insurance wage records and employer data. This slice covers private-sector jobs, excluding government employment, the self-employed and some jobs outside state unemployment insurance programs. Census protects confidentiality with noise infusion and suppresses some estimates. See [QWI 101](https://lehd.ces.census.gov/doc/QWI_101.pdf), especially pp. 4–6, 9–11 and 15.

## Period and coverage

The map compares July–September 2025 with July–September 2024. These data are **not seasonally adjusted**. Using the same quarter a year earlier reduces the influence of recurring seasonal patterns. Each quarter's job changes run from its own start to its own end. They are not annual totals.

The time range in each state's `version_qwi.txt` includes a final quarter for which ending employment is unavailable. QWI estimates ending employment from earnings in the quarter and the following quarter. Arizona and Puerto Rico have wage data through Q4 2025, so Q3 2025 is the latest common quarter with usable flows for 48 states, the District of Columbia and Puerto Rico. The other 48 covered jurisdictions have wage data through Q1 2026. Alaska's file ends in Q2 2016 and Michigan's in Q4 2021. Neither appears in this comparison.

The comparison covers **3,108 of the 3,222 counties and county equivalents** on the map. Alaska accounts for 30 missing areas and Michigan for 83. Census suppressed both quarters for Kalawao County, Hawaii (15005). All other county codes in the map's ACS geography file matched. The builder uses the Census state totals directly, independently of which counties are present. A missing record means the comparison is unavailable. A measured zero remains zero.

## Source fields and verification

For each two-letter area code, the builder reads `qwi_{code}_rh_f_gc_ns_op_u.csv.gz`, for example [Pennsylvania's file](https://lehd.ces.census.gov/data/qwi/R2026Q4/pa/qwi_pa_rh_f_gc_ns_op_u.csv.gz). It selects quarterly unadjusted state and county rows (`Q,U,S` and `Q,U,C`), all industries (`A,00`), private ownership (`A05`) and totals across all worker and firm characteristics (`0,A00,A0,A0,E0,0,0`).

| JSON field | QWI measure or calculation |
| --- | --- |
| `gains` | `FrmJbGn` |
| `losses` | `FrmJbLs` |
| `hires` | `HirA`, all hires including recalls |
| Hires per 100 private jobs | `100 × HirA / averageEmployment` |
| `net` | `FrmJbGn - FrmJbLs`, checked against `FrmJbC` where available |
| `averageEmployment` | `(Emp + EmpEnd) / 2` |
| `gainRate` | `100 × FrmJbGn / averageEmployment` |
| `lossRate` | `100 × FrmJbLs / averageEmployment` |

Fields with the `prior` prefix follow the same rules for the comparison quarter. The rates use the [Census definitions for FrmJbGnR and FrmJbLsR](https://lehd.ces.census.gov/data/schema/V4.14.0/variables_qwir.csv) and are computed from released counts, rounded to four decimal places in percent units. Every input count in both quarters must have a [publication flag](https://lehd.ces.census.gov/data/schema/V4.14.0/label_flags.csv) of 1, 6 or 10. These indicate a usable value without significant distortion. The builder never reconstructs suppressed counts.

For Allegheny County, Pennsylvania (42003), private workplaces gained an estimated 20,243 jobs and lost 27,523 in Q3 2025. That leaves a net decrease of 7,280 jobs. Average employment was 681,387, so the gross loss rate was 4.04%, compared with 4.09% one year earlier.

## Hiring

A hire occurs when a worker has earnings from an employer in the quarter but no earnings from that employer in the preceding quarter. This includes people returning to the employer and hires that replace departing workers. One person can start jobs at several employers. JobsData divides hires by average private employment to compare places. This counts hiring events per 100 jobs, so it can exceed 100. Allegheny County recorded 93,657 hires, or 13.75 per 100 jobs, in July–September 2025.

Census withheld the latest hire count for three counties (13265, 31005 and 31117). The hiring layer covers 3,105 counties and keeps the 3,108 published comparisons of gains and losses separate.

## New firms

[Census Business Dynamics Statistics](https://www.census.gov/data/datasets/time-series/econ/bds/bds-datasets.html) count employer firms in the year ending March 2023. The comparison year ends in March 2022. Census assigns a firm the age of its oldest establishment when the firm starts. We use `fagecoarse = a) 0` to count first-year employers and `job_creation` to measure the jobs they created. An older company opening a new branch does not qualify. A company operating in two counties can appear in both. We use Census state tables directly.

For each geography we divide the first-year firm count by `firms` in the matching all-ages table. Allegheny County had 1,544 new employers out of 23,471 (6.58%). Those new firms created 8,370 jobs. The map reports 3,102 counties and all 50 states plus D.C. A withheld count or denominator leaves the share blank. Published zeros remain zero. These annual figures cover a different period from the quarterly hiring data. Do not add the two.

The [Census source files](https://www2.census.gov/programs-surveys/bds/tables/time-series/2023/) use the `bds2023` prefix for U.S. data and `bdspr2023` for Puerto Rico. Each uses `_st_fac` and `_st_cty_fac` for firm ages, and `_st` and `_st_cty` for totals. The builder checks each file against a pinned SHA-256 hash. Each output row contains new firms, all firms, jobs created by new firms, prior new firms and prior all firms, in that order.

## Reproduction

Run from the repository root using Python 3.10 or later. The first command downloads about 3.94 GB into a separate cache and writes `src/data/risk/local-job-flows.json`. The second rebuilds from cached sources and checks for an exact match. The next two commands build and check the firm data. The last runs offline tests without the cache.

```sh
python3 scripts/build_local_job_flows.py --source-dir /tmp/jobsdata-qwi --download
python3 scripts/build_local_job_flows.py --source-dir /tmp/jobsdata-qwi --check
python3 scripts/build_local_new_firms.py --source-dir /tmp/jobsdata-bds --download
python3 scripts/build_local_new_firms.py --source-dir /tmp/jobsdata-bds --check
python3 -m unittest scripts.test_local_job_flows
```

The script pins a SHA-256 digest of the version files and selected Census checksums in area-code order. It checks the full uncompressed bytes of every CSV against the corresponding official `qwi_{code}.md5sum` entry. When advancing the release, review each final quarter, check geographic coverage and any changed flags, and update the digest and source-row tests together.
