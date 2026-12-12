# When a position or shift disappears

The January 2026 Current Population Survey asked about jobs lost or left from January 2023 through December 2025. A household member could answer for others. Counts represent people age 20 or older across the United States, with any length of service on the lost job. A person can be employed again by the survey date.

The question identifies whether the position or shift was abolished. It does **not** identify AI, automation, outsourcing or any other underlying cause. It cannot establish that a job disappeared permanently. The survey supplies no estimate here for a county, employer, individual job title or a worker’s chance of losing a job. These counts do not enter the exposure score or map.

## What BLS published

[BLS, Worker Displacement, August 27, 2026, Table 8 and technical note](https://www.bls.gov/news.release/archives/disp_08272026.htm) reports 7,445,000 displaced workers. BLS defines this population as wage and salary workers whose plant or company closed or moved (2,112,000), who had insufficient work (2,447,000), or whose position or shift was abolished (2,886,000). The last group alone is the denominator for the January 2026 outcomes in `published`. Of these workers, 67.8% were employed, 20.4% unemployed and 11.8% outside the labor force. The headline figures for workers with three or more years of tenure cover a smaller population.

Table 8 lists the lost occupation and the reason for displacement separately. We use the [Census January 2026 public files](https://www2.census.gov/programs-surveys/cps/datasets/2026/supp/) to count the two together. The resulting occupation figures and sampling margins are JobsData calculations. Using the national share for each occupation would hide differences between groups. Dividing by current employment would mix a three-year count of people with a snapshot of jobs.

## How we count workers

See the [Census technical documentation](https://www2.census.gov/programs-surveys/cps/techdocs/cpsjan26.pdf), attachments 2, 3, 6, 7, 13 and 16. Fixed-width positions below start at one.

1. Select the survey’s displaced-worker recode `PRDISPWK = 1` (1221–1222). This incorporates the survey’s eligibility and recall screens. The 1,590 records match attachment 13. We retain this classification even where the detailed class of worker is missing.
2. Of these, 627 have `PESD2 = 3` (1003–1004), meaning position or shift abolished. Use `PRSDOCC` (1025–1026) for the occupation of the lost job. A missing occupation (54 people, including 18 in this subset) contributes only to the national estimate.
3. Sum `PWSUPWGT` (1191–1200) divided by 10,000 for each population. Match the displaced-worker replicate file on `QSTNUM` and `OCCURNUM` (815–821 in the public file, 1–7 in the replicate file). Require unique matches and identical full weights.
4. Compute the same total with each of 160 replicate weights. Following attachment 16, formulas 2 and 3, variance equals 4/160 times the sum of squared differences between each replicate total and the full-weight total. The approximate 90% sampling margin is 1.645 times the square root of that variance. Round only the final count and margin to the nearest 1,000 people. The margins cannot capture recall errors, proxy reporting or errors in classifying jobs.

The public file yields 7,467,000 displaced workers, including 2,895,000 whose position or shift was abolished. These differ from Table 8 by 22,000 and 9,000, respectively. Census discusses possible differences due to public-use confidentiality protections on page 2-4. We keep the series separate. Attachment 16, Table 2 gives the same public-file displacement count but an illustrative standard error of 205,500. The released weights and stated formula yield 203,837. The reason for the difference is unresolved. We use the calculation from the released weights for all public-file margins.

## Former occupations

JobsData pools small groups. Each displayed count needs at least 30 observations, an estimate of at least 75,000 people and a 90% margin no greater than half the estimate. These editorial thresholds apply to both the displaced population and its abolished-position-or-shift subset. The build stops if either falls short. For example, the subset has 17 practitioner/technical, 11 healthcare support and 22 education records. Only the combined group clears the sample threshold.

The last two columns refer to people reporting an abolished position or shift. Larger groups can have larger totals simply because more people work in them.

| Former occupation group | PRSDOCC | SOC families | Sample | U.S. estimate ± 90% margin |
|---|---|---|---:|---:|
| Management | 1 | 11 | 135 | 603,000 ± 104,000 |
| Business and financial operations | 2 | 13 | 90 | 421,000 ± 88,000 |
| Computer and math | 3 | 15 | 60 | 275,000 ± 71,000 |
| Architecture, engineering, science, social services, law, arts, sports and media | 4–7, 9 | 17, 19, 21, 23, 27 | 61 | 291,000 ± 67,000 |
| Education, training, libraries and healthcare | 8, 10–11 | 25, 29, 31 | 50 | 218,000 ± 53,000 |
| Protective, food, cleaning and personal services | 12–15 | 33, 35, 37, 39 | 38 | 194,000 ± 60,000 |
| Sales | 16 | 41 | 35 | 162,000 ± 53,000 |
| Office and administrative support | 17 | 43 | 70 | 293,000 ± 76,000 |
| Natural resources, construction and maintenance | 18–20 | 45, 47, 49 | 31 | 138,000 ± 48,000 |
| Production, transportation and material moving | 21–22 | 51, 53 | 39 | 194,000 ± 59,000 |

We match each broad former occupation to the corresponding [SOC major group](https://www.bls.gov/soc/2018/major_groups.htm) by definition. The [profile crosswalk](../scripts/onet/README.md) traces each civilian profile to its BLS employment matrix lines. We show a group only when all of a profile’s linked SOC families fall in it. This resolves 337 of 341 civilian profiles. Library technicians and assistants, gaming services, funeral service and purchasing span groups. Military careers lack a civilian link. These profiles can use the national context alone. Never add figures across profiles, since many show the same group.

## Reproduce the estimates

Run from the repository root using Python 3. The script pins both archives by SHA-256 and writes only aggregates to `src/data/risk/displaced-workers.json`. Keep source files outside the repository.

```sh
mkdir -p /tmp/worker-release
for file in jan26pub.zip jan26rep.zip
do
  curl --fail --location --output "/tmp/worker-release/$file" \
    "https://www2.census.gov/programs-surveys/cps/datasets/2026/supp/$file"
done
python3 scripts/build_displaced_workers.py --source-dir /tmp/worker-release --check
python3 -m unittest scripts.test_displaced_workers
```

Omit `--check` to regenerate. Running with only `--check` validates the checked-in file and profile links offline. A new release requires rechecking the survey questions, record layouts, weights, published Table 8, group cutoffs, tests and profile crosswalk.
