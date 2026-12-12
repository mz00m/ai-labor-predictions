# Do the JobsData measures help explain where jobs disappeared?

**12 December 2026 · United States · Retrospective state comparison**

The JobsData measures showed **no consistent improvement** over a simple model using the previous change in the job loss rate. In the year ending March 2026, all four models missed the change by about 0.33 percentage points on average. Excluding occupations where people work close to others from the automation count made little difference in 2026 and increased average error in both earlier years.

## How a state can lose jobs and still grow

From March 2025 to March 2026, Pennsylvania workplaces that shrank lost 317,967 jobs. Workplaces that closed accounted for another 118,966. That adds up to **436,933 private jobs lost**. Meanwhile, expanding or opening workplaces added 439,354 jobs. Pennsylvania ended the year up 2,421.

| March 2025 to March 2026 | At shrinking workplaces | At closing workplaces | Gross losses | Loss rate | Gross gains | Net change |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pennsylvania | 317,967 | 118,966 | 436,933 | 8.2% | 439,354 | +2,421 |
| United States | 8,975,000 | 4,047,000 | 13,022,000 | 9.9% | 13,407,000 | +385,000 |

The [Bureau of Labor Statistics](https://www.bls.gov/news.release/archives/cewbd_10282026.htm) compares private payrolls at each establishment one March apart. A workplace that goes from 100 jobs to 90 contributes 10 losses. The employer could have laid people off or left vacancies unfilled after people quit. A closing can be temporary. These figures cannot tell us who lost a job, which occupations were affected or why an employer cut positions.

BLS uses average employment at the two endpoints as the denominator and adds component rates. We use the published annual rates. Summing four quarterly flows would count changes that can cancel out over the year. BLS publishes national counts in thousands, so the U.S. figures above are approximate.

## Comparing the models

For each of the 50 states and D.C., we set that jurisdiction aside and fit the models to the other 50. The benchmark relates the change in the annual loss rate to the preceding change. For example, to estimate the 2025–26 change, we use the 2024–25 change. Each alternative adds one JobsData measure. The entries are **mean absolute errors in percentage points**. Lower is better.

| Change in annual rate, year ending March | Prior trend | Add automation share | Add five-factor index | Add share excluding close work |
| --- | ---: | ---: | ---: | ---: |
| 2026 gross losses | 0.3333 | 0.3333 | 0.3324 | 0.3319 |
| 2025 gross losses | 0.3217 | 0.3366 | 0.3344 | 0.3375 |
| 2024 gross losses | 0.3154 | 0.3311 | 0.3372 | 0.3318 |
| 2026 losses at shrinking workplaces | 0.2678 | 0.2617 | 0.2718 | 0.2608 |
| 2026 losses at closing workplaces | 0.2070 | 0.2147 | 0.2175 | 0.2131 |
| 2026 gross gains | 0.4233 | 0.4455 | 0.4277 | 0.4448 |

The alternative that excluded close work reduced 2026 loss-rate error by 0.4% relative to the benchmark, improving the result in 26 of 51 places. The difference was about 0.0013 percentage points. BLS reports rates to one decimal place. Extra digits here show the arithmetic. When we held out entire Census divisions, this alternative reduced error by 3.8% in 2026, but increased it by 5.1% in 2025 and 1.1% in 2024.

## What changed in the close-work test?

- **Automation share** counts employment in flagged occupations as a percentage of employment directly matched to a JobsData profile. [May 2025 state estimates](model-validation-state.csv) cover 121,499,310 matched jobs, of which 46,797,670 were flagged.
- **Five-factor index** uses the displayed 0–100 score including occupation-group estimates where applicable. It had little variation. In 43 of the 51 places the score was 53.
- **Share excluding close work** removes 5,232,860 jobs in 28 flagged profiles from the numerator only. At least half of [weighted O*NET responses](work-context.md) for each of these profiles reported working at arm’s length or closer to others. We retained 1,663,870 jobs in 10 flagged profiles with insufficient proximity data. This isolates the effect of excluding known close work and keeps the same denominator in every state. The cutoff is exploratory. Proximity alone cannot establish that jobs are protected.

These calculations use state employment linked to profiles. National profile weights in the work context analysis cover a different set of jobs. The occupation estimates include government employment while the BLS loss data cover private workplaces.

## Limits and reproduction

Each jurisdiction gets equal weight. All estimates use ordinary least squares with an intercept. Other states’ outcomes from the same year enter the fit, and the same December 2026 model snapshot is applied to earlier years. This is a retrospective geographic comparison. States share economic shocks, the periods overlap and the comparisons do not establish statistical significance. The results cannot validate forecasts or quantify AI-related losses for an individual, a county or an occupation. See the [separate checks of hiring and layoffs](model-validation.md).

- [BLS snapshot](job-destruction-bed.csv) includes 2022–26 March endpoints for the states, D.C., Puerto Rico and the United States. Puerto Rico and the U.S. total are excluded from estimation. All 30 sums of state and D.C. levels reconcile with the published national counts within rounding.
- [Proximity snapshot](job-destruction-proximity.csv) records the matched, flagged, close and unknown counts by state. [Results](job-destruction-results.csv) include all 24 comparisons. Positive relative error reduction means lower average error than the prior trend.
- [Business Employment Dynamics files](https://download.bls.gov/pub/time.series/bd/) retrieved 12 December 2026, October 28 release. We use unadjusted annual total private establishment series including the unclassified sector. For example, `BDU0000042000000000110004RA5` is Pennsylvania's gross loss rate. We select `Q01` in the annual series for March. The [script](../scripts/validate_job_destruction.py) lists the other series codes and verifies the SHA-256 digest of the [original download](https://download.bls.gov/pub/time.series/bd/bd.data.0.Current), which BLS replaces as it updates the data.

Run the first command from the project root with Python 3.10 or later to verify all saved results offline. The second also checks the original BLS file and recalculates the proximity counts from the project data.

```sh
python3 scripts/validate_job_destruction.py
python3 scripts/validate_job_destruction.py --current --source /path/to/bd.data.0.Current
```
