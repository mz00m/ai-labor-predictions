# When tasks change, what still brings people together?

A speech-language pathologist might use AI to draft notes and still work closely with a patient. The JobsData model flags the occupation for potential task automation. In O*NET's 2022 work context record, 98% of responses placed the work at arm’s length or closer to another person. Both observations can be true. Neither tells us whether an employer cut a position.

## What the percentages measure

These are national O*NET survey response shares, combined across related titles using 2025 U.S. employment. Some responses come from occupational experts. The three questions are separate and may overlap. Adding the percentages would count some people more than once.

| What people report | O*NET Work Context item | Included response categories |
| --- | --- | --- |
| Face-to-face discussions with individuals or teams every day | 4.C.1.a.2.l | 5, every day |
| Working at arm’s length or closer to other people | 4.C.2.a.3 | 4, moderately close, plus 5, very close |
| Using hands to handle, control or feel objects, tools or controls more than half the time | 4.C.2.d.1.g | 4, more than half the time, plus 5, continually or almost continually |

A job may involve daily discussions with colleagues that could move online. A worker may stand close to others because of the current workplace layout. Hand use includes operating controls. A low response share does not establish that AI can do the work. A high share does not establish that an employer will retain the job. The percentages describe responses, not hours of work, activity weights or layoff probabilities.

## Why show proximity separately?

In the December 12, 2026 JobsData model, the physical and interpersonal work rule would divert a job from the automation group if those activities together reached 30% of total activity importance. Among 329 rated job profiles, that measure ranges from 16.7% to 29.1%, with a median of 22.8%. The rule never activates. The separate test for regulated or relationship-based fields can still apply.

Proximity directly asks about the work setting. It is a different question with a different denominator. It supplies context alongside the original flag and five-factor score. The descriptive cutoff of at least half of responses does not change either. The estimates cannot establish which workers lost a job.

| Response required for the close-work group | All rated profiles meeting it | Flagged profiles meeting it | Jobs in those flagged profiles using U.S. profile weights |
| --- | ---: | ---: | ---: |
| At least 40% | 168 | 45 | 18,640,800 |
| At least 50% | 135 | 28 | 5,698,700 |
| More than 50% | 132 | 26 | 5,391,600 |
| At least 60% | 110 | 19 | 3,507,700 |

Of 158 flagged profiles, 148 have usable proximity estimates. At the 50% cutoff, 28 meet the threshold, 120 fall below it and 10 lack sufficient data. The missing profiles represent 1,893,400 of the 50,923,900 U.S. jobs in flagged profiles. The figure above counts all employment in qualifying profiles. It does not count individual workers who reported close contact. These national profile weights differ from Census resident counts and regional workplace employment.

Two flagged profiles, logisticians and surveyors, sit exactly at 50%. The wider cutoff comparison shows how much the choice matters. Treat it as a display convention. There is no evidence that crossing 50% brings a sudden change in job security.

## Reconstructing the estimates

1. Use the [same occupation links as the map](../scripts/onet/README.md). The 341 civilian profiles cover 605 BLS employment lines. Of those, 557 O*NET occupation codes contribute to the rated profiles. Use only those exact matches. The military profile and 12 civilian profiles lack sufficient activity coverage.
2. For each question and matched occupation, select the response percentages on the **CXP** scale. Verify the response labels against the Work Context Categories file. The **CX** scale is an average rating and cannot be read as a percentage.
3. Discard a line for that question if any response category needed for the calculation has a recommendation to suppress. Never substitute a zero or recover the value by subtraction. Retain incumbent responses with flag N and occupational expert responses with flag n/a. Expert responses lack the incumbent statistical quality flag. Seven codes have no response distribution for these questions.
4. Add the chosen category percentages within an occupation. Average those sums across usable occupations in the profile, weighted by [BLS national employment for 2025](https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm). The number of respondents is not an employment weight.
5. Compute each question’s coverage by dividing the employment in usable lines by employment across **all** linked BLS lines for the profile. Withhold the answer when coverage falls below 50%. This safeguard is separate from the close-work cutoff above.

**Example.** O*NET reports 31.55% at arm’s length and 44.61% very close among registered nurses. That gives 76.16% for the combined measure. For kindergarten and elementary teachers, the two occupational estimates are 90.81% and 97.28%. Combining them with 111,200 and 1,419,300 jobs respectively gives 96.81%. Physicians and surgeons have usable proximity responses for just 45.25% of linked employment, so we withhold their result.

## Coverage and limits

| Measure | Profiles with an estimate | Of these, partial employment coverage | Detailed lines omitted for suppression |
| --- | ---: | ---: | ---: |
| Daily discussions | 310 | 27 | 31 |
| Proximity | 303 | 30 | 43 |
| Hand use | 298 | 22 | 49 |

Among the 303 proximity estimates, 189 use only workers’ responses, 99 use only occupational experts and 15 combine both. The underlying records span 2005 through 2026. Eighty-three profiles include a record dated before 2020. These are O*NET record dates and may differ from the interview dates. Individual proximity samples range from 12 to 92 respondents. The original shares are rounded and a reported zero can occur in a small sample. The archive’s statistical flags and our employment coverage rule cannot eliminate sampling error or bias from missing titles.

The [output file](../src/data/risk/work-context.json) contains a record for every profile and every question. The field `pct` uses 0 to 100, with null for an unavailable answer. The field `coverage` uses 0 to 1. The counts `suppressed` and `missing` refer to linked BLS lines. Missing includes lines with no usable activity match. Dates, source types and minimum and maximum sample sizes refer to the lines available before the coverage check. We retain extra decimals to avoid display rounding changing the split at 50%.

## Sources and checks

JobsData adapted the Work Context and Work Context Categories tables in the [O*NET 31.0 database](https://www.onetcenter.org/dl_files/database/db_31_0_text.zip), from the U.S. Department of Labor, Employment and Training Administration, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). JobsData combined responses, weighted occupations, applied coverage rules and linked the results to the existing profiles. The Department of Labor has not approved, endorsed or tested these changes.

Run the following from the repository root with Python 3.10 or later. The first two commands work offline. The third checks the original ZIP’s SHA-256 hash, regenerates every result in memory and compares it with the saved version. Omit `--check` from that last command to update the output after review.

```sh
python3 -m unittest scripts.test_work_context
python3 scripts/build_work_context.py --check
python3 scripts/build_work_context.py --check --onet-file /path/to/db_31_0_text.zip
```
