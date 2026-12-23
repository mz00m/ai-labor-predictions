# Weekly stewardship scorecard

Fold this into the existing weekly editorial/release review and the bounded specialist learning loop, not a new automation or parallel release lane. Record the actual completed interval, scope and comparable prior interval; use existing project logs, Git/CI, the site, or authorized aggregate feedback. No new analytics or external services. Preserve a dated record; never report a metric you did not measure.

| Measure | Record | Interpretation |
|---|---|---|
| Due-source coverage | substantive checked / due; blocked, not due, revised separately | A failed retrieval is not a successful check. |
| Missed material evidence | eligible unique finds recovered by an independent retrospective that the original pass missed / unique eligible finds in the checked retrospective sample | Incomplete sample, not recall across all research. Audit a bounded comparable source packet. |
| Duplicate proposals | duplicate candidate IDs/vintages / all candidate records; also accepted/rejected/incomplete counts | Deduplicate before promotion; don't reward more proposals alone. |
| Integrity / release quality | misleading inferences prevented; post-release verified corrections; exact-head green CI, matching previews and verified production / attempted releases; categorize blocker or rollback | Separate pre-release catches from escaped defects. No forced releases to improve a rate. |
| Page performance & usability | same route/device/viewport and comparable build/network/cache; median of repeated measured browser loads plus errors, key journey pass/fail, screenshots; existing aggregate reader feedback if appropriate | Lab timings are directional, not live-user performance; label unknowns and avoid tiny segments. |

Select **one** highest-value measurable problem for the week. Record: baseline, root-cause hypothesis, owner and evidence, constrained intervention, success measure/rollback trigger, test window, and measured result with limitations. For example: target a reproducible build bottleneck, or compare a matched old-vs-new search tactic on a blinded source packet. Keep the standard registered-source coverage and review gate. Prefer repeatable reductions in misses, duplicates, defects or latency over new machinery.

If baseline is unavailable, establish it first. Do not fabricate a target or claim an improvement from unequal windows. Retain only a demonstrated correction or repeatable benefit; otherwise revert the tactic or keep testing. Review that week's user journey at narrow and wide widths, using [verify](../.claude/skills/verify/SKILL.md), and report only meaningful new outcomes, not routine checks. Use one release editor, one scoped PR, existing tests, preview and production verification; no independent agents deploying changes.
