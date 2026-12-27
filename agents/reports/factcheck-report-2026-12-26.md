# jobsdata.ai monthly fact-check — 2026-12-26

## Summary

**Overall severity: HIGH for legacy-data integrity; MEDIUM for the current public reading experience.** I found no critical error in the currently displayed comparable chart series, no missing active reference, no out-of-bounds interval, and no aggregate drift above the repository audit's 1 percentage-point threshold. The main unresolved integrity issue is the retained legacy aggregate for `overall-us-displacement`: it still combines a productivity estimate, gross global churn, and a conditional equilibrium as if they were commensurate U.S. net job-displacement percentages. The public UI excludes those proxies and the v1 API marks the aggregate as archived, which limits current reader impact, but the underlying `currentValue` and history remain numerically misleading if consumed without the caveat.

Three older FactSet history links and 16 contextual-overlay links returned 404/410. Ten verified source records added recently do not yet have matching `source-content` files. Ten explicitly synthetic/unverified registry records still claim stale `usedIn` targets, unchanged from the December 2 report. No site data, methodology, forecast, database, settings, or production system was changed.

Audited revision: [`0357fbb58370c9974f1720947ad460c5f87f0729`](https://github.com/mz00m/ai-labor-predictions/commit/0357fbb58370c9974f1720947ad460c5f87f0729). Main was rechecked after validation and still pointed to this revision.

## Coverage

| Area | Checked | Result |
|---|---:|---|
| Active prediction files | 20 / 20 | Parsed; 180 history points, 1,301 overlays, 1,248 local source entries (789 unique) |
| History and overlay references | 1,481 / 1,481 | Every referenced source exists locally and in `confirmed-sources.json` |
| Bounds, signs and dates | 180 / 180 history points | No invalid date or confidence bound excluding its point estimate |
| Stored aggregates | 20 / 20 | Independently recomputed with the checked-in tier × recency × sample-size × proxy formula |
| Registry | 945 / 945 | Declared total 945 matches; 932 verified and 13 deliberately unverified |
| Source content | 945 registry IDs + 951 files | 935 / 945 registry IDs have a same-ID content file; 10 missing; 16 content-only files |
| Source URLs | 835 / 835 unique URLs attempted | 672 resolved; 136 access-restricted; 21 returned 404/410; 1 returned 503; 5 other access/transport outcomes. The 944 URL-bearing records collapse to 835 unique URLs; one restricted record intentionally has no URL. |
| Recurring registry | 50 / 50 | Schema and dates reviewed; 2 series due for publisher review |
| Primary-source numerical reopen | 7 high-risk claims | Reopened BIS, Census, Goldman, MIT/Acemoglu, NBER, WEF and the current release handoff source; this is **not** a 180/180 original-table replication |
| Original-table replication | 7 / 180 risk-selected points/claims | 173 point-level original tables were not independently reopened in this run and are not counted complete |
| Recent/open work | 9 open PRs; 4 recent generated/review branches | No concurrent fact-check work newer than current main; generated branches reviewed were behind main |

The URL result records only what the server returned to this audit client. A 401/403/451, 429, timeout or transport error is **not** counted as a broken link. Conversely, search-engine cache visibility does not cure a live 404/410.

## Findings

### HIGH — Legacy displacement aggregate still mixes incompatible units

Locations: `src/data/predictions/displacement/overall.json:35-50`, `:55-68`, and `:72-88`; export mitigation in `src/app/api/v1/predictions/prediction-export.ts:12-22` and `src/app/api/v1/predictions/[slug]/route.ts:38-48`.

- Acemoglu reports a 0.53–0.66% ten-year TFP effect, not a share of jobs displaced. The stored point is `0.5` and admits there is no documented conversion.
- WEF reports 92 million jobs displaced and 170 million created globally from all drivers: 22% gross churn and **+7% net employment**, not 8% U.S. net AI job loss.
- Wang and Wong report 23% long-run employment loss in one conditional “some-AI” equilibrium, with half in five years; the unbounded-AI equilibrium has little employment loss. The stored `11.5` is a scenario, not a central forecast.

The recalculated archive aggregate is 1.4%, matching the stored value. That arithmetic match does not repair the dimensional mismatch. Current UI code filters proxies from the displayed study panels, and the API sets `archiveAggregate: true` with a caveat, so this is not a current chart-series error. Recommended correction: retire the blended value from the underlying active prediction object or move the incompatible entries to context-only records; preserve compatibility through an explicitly versioned archive rather than an apparently current `currentValue`.

Primary evidence: [Acemoglu, *The Simple Macroeconomics of AI*](https://economics.mit.edu/sites/default/files/2024-04/The%20Simple%20Macroeconomics%20of%20AI.pdf), [WEF Future of Jobs 2025, Figure 2.1](https://reports.weforum.org/docs/WEF_Future_of_Jobs_Report_2025.pdf), and [NBER w33867](https://www.nber.org/papers/w33867).

### MEDIUM — Three stored `currentValue` fields do not equal the checked-in formula

| Prediction | Location | Stored | Recomputed | Difference |
|---|---|---:|---:|---:|
| Education | `src/data/predictions/displacement/education-sector.json:8` | 1.4 | 1.9 | +0.5 pp |
| Financial services | `src/data/predictions/displacement/financial-services.json:8` | 7.3 | 7.2 | −0.1 pp |
| Median wage | `src/data/predictions/wages/median-wage-impact.json:9` | −0.4 | −0.8 | −0.4 pp |

All other 17 stored values match. `auto-audit.js` flags only drift greater than 1 pp, so it reports zero must-fix findings. These three mismatches therefore survive routine validation. Their public chart pages now emphasize individual findings rather than these blends, but the records are internally inconsistent. Recommended correction: either synchronize the stored values or mark them as archived and stop treating sub-threshold drift as a pass.

### MEDIUM — 21 unique source URLs returned 404/410

Three are history-point sources in the legacy FactSet sequence:

| Source | Location | Status |
|---|---|---:|
| `factset-earnings-q1-2023` | `src/data/predictions/signals/earnings-call-mentions.json:16` | 404 |
| `factset-earnings-q2-2023` | `src/data/predictions/signals/earnings-call-mentions.json:26` | 404 |
| `factset-earnings-q3-2023` | `src/data/predictions/signals/earnings-call-mentions.json:36` | 404 |

The current comparable FactSet line begins in Q4 2025, but the older records remain in the disclosure and API. Search still locates cached FactSet articles with the same claims (110 calls in Q1, 177 in Q2, and 152 in Q3), so the values are corroborated but the stored live links are broken.

Sixteen broken URLs back contextual overlays: `duolingo-ai-first-2025`, `fairwork-cloudwork-report-2025`, `bofa-q4-2025-ai-coding-2026`, `chegg-enrollment-decline`, `chegg-layoffs-2025`, `cui-microsoft-copilot-2025` (410), `atlanta-fed-ai-demand-southeast-2026`, `indeed-cnbc-radical-transform`, `gallup-worker-ai-adoption-2025`, `dellacqua-jagged-frontier-2023`, `otis-kenyan-entrepreneurs-2023`, `indeed-geo-premiums-2024`, `indeed-overall-postings-2025`, `indeed-wage-tracker-2025`, `pwc-ai-jobs-barometer-finance-2025`, and `queen-mary-turing-freelancer-2025`. `kim-jin-lee-pixiv-illustrators-2026` is present in a local chart source array but not referenced by a point/overlay and returned 410. `adobe-creative-survey-2024` and `indeed-total-postings-2025` are registry-only and returned 404 (the latter shares the broken Indeed URL).

Recommended correction: replace each with a canonical publisher page, DOI or stable archive snapshot after re-verifying the exact claim. Do not silently substitute a search result or secondary article.

### MEDIUM — Ten active registry sources lack source-content records

Locations: `src/data/confirmed-sources.json:37-176`.

Missing IDs: `yale-budgetlab-firm-ai-adoption-2026`, `wiles-horton-ai-job-posts-2026`, `jabarian-henkel-voice-ai-2026`, `uk-linkedin-entry-level-hiring-2026`, `wistuba-brazil-hires-separations-2026`, `indeed-training-ai-exposure-2026`, `brosch-ai-apprentices-2026`, `anthropic-mit-social-science-rct-2026`, `nyfed-ai-employment-expectations-2026`, and `boston-fed-ai-job-loss-fears-2026`.

All ten are verified registry records but are not cited by a live chart. The search build confirms 922 rich records out of 932 verified sources. A separate source-summary workflow already exists, so this report does not open competing backfill work. Recommended correction: let that scoped review add the ten summaries after source-by-source verification.

Sixteen `source-content` files no longer have a registry ID: `agrawal-ai-science-2026`, `agrawal-augmentation-task-model-2026`, `bis-gambacorta-codefuse-productivity-2024`, `careervillage-ai-resilience-report-2026`, `casselman-nyt-ai-work-history-2026`, `epj-ai-economic-divide-2025`, `factset-earnings-q4-2022`, `factset-earnings-q4-2025`, `imas-schaal-ai-labor-market-review-2026`, `itrev-beane-human-vibes-2025`, `korinek-ai-tool-vs-agi-2026`, `metr-becker-ai-dev-productivity-2025`, `nber-diaz-training-within-firms-2025`, `shukla-imas-meaning-of-work-2026`, `sivulka-institutional-ai-2026`, and `thompson-ai-economy-26-facts-2026`. Preserve these until editorial intent is confirmed; do not auto-delete them.

### LOW — Ten synthetic registry records still advertise stale chart usage

Unchanged from the December 2 report. Locations: `src/data/confirmed-sources.json:7358-7598`.

`adobe-creative-survey-2024`, `bls-contingent-2025`, `bls-tech-vs-nontechmetro-2025`, `brynjolfsson-bls-productivity-2026`, `claude-code-github-2026`, `ft-gig-economy-squeeze`, `harvard-health-policy-2024`, `nber-ai-wages-2023`, `pearson-smarthinking-2025`, and `x-ai-salaries-thread` all have `verified: false`, `synthetic: true`, and a nonempty `usedIn`, but none appears in an active prediction's local source array. One points to nonexistent `geographic-wage-divergence`.

These do not affect charts. Recommended correction: clear the stale `usedIn` values or move the synthetic fixtures out of the confirmed registry while retaining any required test fixture separately.

### LOW — Two recurring series are due, but no new edition was verified

- `factset-earnings-ai-mentions` (`src/data/recurring-sources.json:157`): last ingested September 21, 2026. Publisher search found the Q2 final (67%, 331/493) but no Q3 2026 final.
- `microsoft-ai-diffusion` (`src/data/recurring-sources.json:727`): last ingested September 21, 2026. Microsoft's live report page still identifies Q2 2026 (18.8% worldwide); no Q3 edition was verified.

These are overdue checks, not missing-release findings. Do not advance `lastIngested` or claim a skipped release without a publisher artifact.

### LOW — Auto-audit duplicate warning is a false positive

`src/data/predictions/exposure/workforce-exposure.json:56-80` contains two BIS scenarios on the same publication date and source: 17% of skills at moderate AI capability and 36% at high capability. The primary BIS abstract reports both values. They are distinct findings, not duplicate rows. `auto-audit.js` keys history duplicates only by date plus source ID, so it emits one warning. Recommended correction: include value/finding/scenario identity in that audit key; do not delete either point.

## Reconciliation with `factcheck-2026-12-02`

| December 2 concern | Current status |
|---|---|
| Goldman 25% labeled as workforce exposure | **Resolved for readers.** The point now says “Work tasks” and the chart explains that studies count workers, occupations, skills or pay. Goldman reports both roughly two-thirds of jobs exposed and up to one-quarter of work substitutable. |
| Acemoglu TFP used as displacement | **Mitigated, not resolved.** It is excluded from visible direct evidence and the API marks the aggregate archived, but it remains in active history and the 1.4 legacy aggregate. |
| BTOS methodology break | **Resolved.** Comparable series begins November 16, 2025; earlier narrow-question points remain archival and are not connected. The public disclaimer links Census's wording note. |
| BLS May 2023 programmer snapshot cited for a longitudinal decline | **Resolved.** It is no longer a history point; the overlay now states only the 120,370 May 2023 employment level supported by the page. |
| Ten stale `usedIn` references | **Unresolved**, but isolated to synthetic/unverified registry records. |
| Klarna 66% stale | **Resolved as context.** Later 69% (year through June 2025) and 80% (calendar 2025) disclosures are present as overlays; the first-month 66% point is explicitly labeled. |
| WEF gross displacement presented as net loss | **Mitigated, not resolved.** Retained only inside the archived aggregate/history with explicit proxy context. |
| Conditional NBER scenario presented as central forecast | **Mitigated, not resolved.** Retained only inside the archived aggregate/history with scenario context. |

## Validation and limitations

- `node scripts/autoresearch/auto-audit.js` (no `--fix`): exit 0, 205 passes, 0 must-fix, 1 warning (the BIS false positive), 2 freshness notices.
- `npx vitest run`: 83 files, 474 tests passed.
- `python3 -m unittest discover -s scripts -p 'test_*.py'`: 32 tests passed.
- `npx tsc --noEmit --incremental false`: passed after generating the ignored search index. A direct first attempt failed only because that generated module was absent.
- Production build: passed using `node --import tsx` for the repository's generation steps, then `npx next build`; 1,378 static pages generated. The normal `npm run build` wrapper could not run because this sandbox forbids the `tsx` CLI's local IPC socket (`EPERM`), not because of repository code.
- Browser, signed-in, database, email, payment, assessment submission, deployment and live production tests were not run. No site database connection was made.
- Review independence is serial, not a second-person review: this report was produced from a fresh disposable checkout and primary-source reopens, but no separate reviewer was invoked. The draft PR therefore remains a manual-review handoff, not an approval.
- The audit attempted every unique registry URL, but it did not bypass paywalls, bot blocks or restricted sources. The 136 restricted, 1 transient and 5 other access outcomes are not counted as verified content or as broken links.
- Complete structural coverage does not equal complete substantive replication. Only seven high-risk/current claims were reopened against primary publisher material. The other 173 history-point source tables were not independently reopened in this run and are explicitly skipped rather than counted complete.

## Priority decisions

1. **Do not restore the 1.4% legacy blend as a public forecast.** Finish separating the archive from the active prediction object/API contract.
2. **Repair the three broken FactSet history links first**, then the 16 broken contextual links; preserve claim-level evidence and dates.
3. **Reconcile the three sub-threshold aggregate drifts** or make their archived status machine-readable.
4. **Let the existing source-summary review handle the ten missing content records**; avoid a duplicate branch.
5. **Treat the two recurring series as checked/no-release-found**, not ingested.
