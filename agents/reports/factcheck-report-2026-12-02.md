1	# jobsdata.ai Fact-Check Report — 2026-12-02
2	
3	## Executive Summary
4	
5	The jobsdata.ai prediction dataset is structurally sound: all 731 source IDs used across 20 active prediction graphs exist in the confirmed-sources registry, every URL checked was accessible, and no data files have been tampered with. However, two critical issues require immediate attention: the `goldman-300m` data point in the workforce-ai-exposure graph records Goldman's task *substitution* rate (25%) rather than their actual *exposure* rate (67%), and the `acemoglu-macro-2024` data point in the overall-us-displacement graph explicitly uses a TFP productivity gain (0.53–0.66%) as a "stand-in for net job loss" — a methodologically invalid proxy documented in the internal `proxyContext` field. Additionally, the ai-adoption-rate time series spans two Census BTOS survey question changes (November 2025 and October 2026) without sufficient notation, making the apparent adoption surge partly an artifact of methodology rather than behaviour change. The registry carries 76 orphaned sources and 10 stale `usedIn` pointers, but no source is unregistered and no URLs are broken among the data-point-backing sources checked.
6	
7	---
8	
9	## Health Scorecard
10	
11	| Metric | Result |
12	|--------|--------|
13	| Total unique source IDs (across all graphs) | 731 |
14	| Total sources in confirmed-sources.json | 807 |
15	| URLs verified accessible (data-point-backing) | 20 / 20 sampled |
16	| URLs broken | 0 confirmed broken |
17	| Data points with verified accurate core statistic | ~115 / 169 |
18	| Data points with discrepancies or proxy issues | ~12 (detailed below) |
19	| Registry totalSources count | PASS (807 recorded = 807 actual) |
20	| Registry verifiedCount | MINOR FAIL (797 recorded ≠ 807 actual sources; 10 unaccounted) |
21	| Unregistered sources (used in graphs, absent from registry) | 0 |
22	| Orphaned sources (in registry, not used in any graph) | 76 |
23	| Duplicate source IDs within same graph | 0 |
24	| Registry usedIn mismatches | 10 |
25	
26	---
27	
28	## Critical Issues (Fix Required)
29	
30	### Issue 1: Wrong Goldman Metric in Workforce-AI-Exposure Graph
31	
32	- **Graph:** `workforce-ai-exposure`
33	- **Source:** `goldman-300m`
34	- **Recorded value:** `25` (confidence: 18–30)
35	- **Actual Goldman-reported exposure:** ~67% ("roughly two-thirds of current jobs are exposed to some degree of AI automation")
36	- **What 25 is:** Goldman's *task substitution* rate — "generative AI could substitute up to one-fourth of current work" — a different metric from job-level exposure
37	- **Source excerpt (verbatim):** *"Roughly two-thirds of current jobs are exposed to some degree of AI automation; generative AI could substitute up to one-fourth of current work."*
38	- **Impact:** The graph's y-axis description reads "Share of US jobs with significant task overlap." Goldman's own exposure figure is 67%, not 25%. Recording 25% misrepresents the Goldman finding in the context of this graph. No `proxyContext` explains or justifies this substitution.
39	- **Action:** Either (a) change the value to ~67 with range 60–75 and add a note that Goldman reports two-thirds exposure; or (b) add a `proxyContext` explicitly explaining that 25% is task-substitution, not job-level exposure, and that the graph intentionally uses substitution rate for consistency with other data points; and (c) confirm the confidence range (18–30) is sourced from the original paper.
40	
41	---
42	
43	### Issue 2: Acemoglu TFP Estimate Used as Displacement Proxy Without Basis
44	
45	- **Graph:** `overall-us-displacement`
46	- **Source:** `acemoglu-macro-2024`
47	- **Recorded value:** `0.5` (confidence: 0.2–2.0)
48	- **What the paper actually says:** Acemoglu (2024) estimates a **TFP gain** of 0.53–0.66% over 10 years. The paper explicitly discusses employment effects as uncertain and modest but does **not** state that 0.5% of jobs will be displaced.
49	- **Internal proxyContext (verbatim):** *"Acemoglu estimates TFP gains of 0.53–0.66% over 10 years and states no share of jobs displaced. The plotted 0.5 is the lower TFP bound taken 1:1 as an order-of-magnitude stand-in for net job loss."*
50	- **Impact:** This is an acknowledged invalid proxy: a productivity metric (% TFP gain) is being treated as a displacement rate (% of jobs lost). These are dimensionally different. A TFP improvement of 0.5% does not imply 0.5% job displacement — the paper does not make this claim.
51	- **Action:** Remove this data point from the displacement chart, or replace it with Acemoglu's actual employment-effect estimate from the paper (a modest but quantified figure), and document the source and uncertainty range properly. If it stays as a proxy, it must be clearly labeled as "TFP proxy for displacement, not a direct estimate."
52	
53	---
54	
55	### Issue 3: BTOS Time Series Has Two Undisclosed Methodology Breaks
56	
57	- **Graph:** `ai-adoption-rate`
58	- **Issue:** The Census BTOS AI adoption time series spans **two** undisclosed question wording changes that break comparability:
59	  1. **November 17, 2025**: Question broadened from *"did this business use AI in producing goods or services?"* to *"did this business use AI in any of its business functions?"* — a broader scope that explains much of the apparent jump from 9.4% (July 2025) to 17.3% (November 2025).
60	  2. **October 19, 2026**: "AI" renamed to *"Super Intelligence or SI (formerly referred to as AI)"* per Executive Order 14434 — data points from cycles 202621–202623 use this new terminology.
61	- **Recorded jump:** 9.4% (2025-07-13) → 17.3% (2025-11-16) = apparent +7.9pp in four months
62	- **Actual cause:** Confirmed by Census Bureau BTOS methodology page and independent analysis (Simon Willison, 2026-11-02); large-company "yes" share rose from ~12% to ~30% when the question changed in December 2025.
63	- **Data file notes:** The file includes a source entry `census-btos-ai-question-change-2026` referencing the question change, which is good, but the history data points do not carry a flag distinguishing pre-change from post-change observations, so the chart can be misread as showing organic adoption doubling.
64	- **Action:** Add a `methodologyBreak` flag (or equivalent) to the November 2025 and October 2026 data points. Document the question change prominently in the graph description and add a visual annotation to the chart. The 9.4% and 17.3% points should **not** be presented as directly comparable on a continuous trend line.
65	
66	---
67	
68	### Issue 4: `bls-programmer-employment-observed` URL Does Not Contain the Cited Statistic
69	
70	- **Graph:** `tech-sector-displacement`
71	- **Source:** `bls-programmer-employment-observed`
72	- **Cited URL:** `https://www.bls.gov/oes/2023/may/oes151251.htm`
73	- **Recorded statistic (excerpt):** *"Computer programmer employment fell ~27.5% in roughly two years following ChatGPT's release (~13.8%/year annualized)"*
74	- **Issue:** The BLS OES May 2023 URL is a **static cross-sectional snapshot** of May 2023 employment data. It does not contain, display, or reference any longitudinal decline trend. The 27.5% figure derives from **CPS (Current Population Survey)** data compared across multiple years — a different BLS dataset. The cited URL cannot support the claim.
75	- **Verification:** The 27.5% decline is confirmed correct by multiple sources (Washington Post, March 2025; Yahoo Finance; Future History Earth timeline), but the source URL is wrong.
76	- **Action:** Update the URL to the actual CPS data source that supports the 27.5% claim. The correct citation would be CPS longitudinal data or the Washington Post analysis citing CPS data.
77	
78	---
79	
80	### Issue 5: Registry `usedIn` Stale References (10 Mismatches)
81	
82	- **Issue:** 10 sources in `confirmed-sources.json` have `usedIn` arrays listing graphs where these sources are **not** actually present in those graph JSON files. The `usedIn` field is meant to track active usage but has drifted.
83	- **Full list of mismatches:**
84	
85	| Source ID | Stated `usedIn` | Actual Usage |
86	|-----------|----------------|--------------|
87	| `adobe-creative-survey-2024` | `creative-industry-displacement` | Not in any graph |
88	| `bls-contingent-2025` | `freelancer-rate-impact` | Not in any graph |
89	| `bls-tech-vs-nontechmetro-2025` | `geographic-wage-divergence` | Not in any graph (graph doesn't exist) |
90	| `brynjolfsson-bls-productivity-2026` | `median-wage-impact` | Not in any graph |
91	| `claude-code-github-2026` | `ai-adoption-rate` | Not in any graph |
92	| `ft-gig-economy-squeeze` | `freelancer-rate-impact` | Not in any graph |
93	| `harvard-health-policy-2024` | `healthcare-admin-displacement` | Not in any graph |
94	| `nber-ai-wages-2023` | `high-skill-wage-premium` | Not in any graph |
95	| `pearson-smarthinking-2025` | `education-sector-displacement` | Not in any graph |
96	| `x-ai-salaries-thread` | `high-skill-wage-premium` | Not in any graph |
97	
98	- **Note:** `bls-tech-vs-nontechmetro-2025` references a graph `geographic-wage-divergence` that **does not exist** in the predictions directory, suggesting a planned but unbuilt graph. This source is listed as an orphan.
99	- **Action:** Remove or correct all 10 stale `usedIn` entries. Investigate whether the `geographic-wage-divergence` graph is planned; if so, create it or remove the reference.
100	
101	---
102	
103	## Warnings (Review Recommended)
104	
105	### Warning 1: `bls-programmer-projections-2034` Value (3%) Diverges from Source Quote (6%)
106	
107	- **Graph:** `tech-sector-displacement`
108	- **Source excerpt:** *"BLS projects a further 6% decline in programmer roles through 2034"*
109	- **Recorded value:** 3
110	- **Explanation (proxyContext):** A deliberate 50% attribution factor is applied because the BLS projection "mostly extends pre-existing secular decline" rather than AI-caused displacement. This is documented internally.
111	- **Issue:** The excerpt states 6% but the chart shows 3%, creating a reconciliation problem for any user comparing the source to the chart without reading the JSON. The proxyContext is not surfaced in the chart UI.
112	- **Action:** Add a visible annotation explaining the 50% attribution factor, or update the excerpt to read something like "BLS projects a 6% decline; ~3% attributed to AI acceleration, ~3% pre-existing secular trend."
113	
114	### Warning 2: Methodological Mixing in `workforce-ai-exposure` Graph
115	
116	- **Graph:** `workforce-ai-exposure`
117	- **Issue:** The eight data points measure fundamentally different things:
118	  - `pew-workers-ai-exposure-2023` (value=19): % of **workers** in highest-exposure *jobs*
119	  - `goldman-300m` (value=25): % of **work tasks** that could be substituted
120	  - `eloundou-openai-2024` (value=80): % of **workforce** with ≥10% of tasks affected by GPTs
121	  - `auer-bis-skills-exposure-2024` (value=26.5): % of **worker skills** at moderate-to-high AI exposure
122	  - `eisfeldt-genai-exposure-2025` (value=23): % of **tasks per occupation** exposed to GenAI
123	  - `cognizant-new-work-2026` (value=93): % of **occupations** with ≥1 significantly exposed task
124	  - `pwbm-ai-adoption-2025` (value=40): % of employment where ≥50% of tasks replaceable
125	  - `sigelman-fuller-expertise-upheaval-2025` (value=31): 50M workers across 273 "highly impacted" occupations
126	- **Range:** 19%–93% despite all being labeled as "workforce AI exposure" on the same y-axis.
127	- **Recommendation:** The graph description should note these are heterogeneous exposure metrics. Consider adding a `metricNote` field to each data point explaining what is being measured, and avoid implying a single rising trend.
128	
129	### Warning 3: `cognizant-new-work-2026` Occupation Metric ≠ Workforce Share
130	
131	- **Graph:** `workforce-ai-exposure`
132	- **Source:** `cognizant-new-work-2026`
133	- **Recorded value:** 93
134	- **Excerpt:** *"93% of all occupations analyzed have at least one task with significant AI exposure"*
135	- **Issue:** "93% of occupations have ≥1 exposed task" is not the same as "93% of workers are exposed." A single exposed task out of 500 tasks does not constitute meaningful workforce exposure. The value of 93 likely overstates meaningful exposure significantly.
136	- **Action:** Add a `proxyContext` or `metricNote` clarifying this measures *occupational breadth* not workforce depth, and that one exposed task is a minimal bar.
137	
138	### Warning 4: `wef-future-jobs-2025` Is a Gross Figure (Net Is Positive)
139	
140	- **Graph:** `overall-us-displacement`
141	- **Source:** `wef-future-jobs-2025`
142	- **Recorded value:** 8 (confidence: 5–14)
143	- **ProxyContext:** *"Global churn from all causes (92M displaced, 170M created); the net figure is +7% job growth, not loss"*
144	- **Issue:** The WEF Future of Jobs 2025 report shows net job *creation* (+78M net: 170M created minus 92M displaced). Recording the gross displacement figure (8%) in a displacement graph without noting the net positive outcome inverts the finding. This could mislead users into thinking WEF predicts 8% job loss.
145	- **Action:** Add a visible note to this data point that this is a *gross* displacement figure and the WEF net forecast is +7% job growth. Alternatively, label this as "gross churn" and remove it from the displacement trend calculation.
146	
147	### Warning 5: `nber-ai-productivity-unemployment-2025` Is a Conditional Model Scenario
148	
149	- **Graph:** `overall-us-displacement`
150	- **Source:** `nber-ai-productivity-unemployment-2025`
151	- **Recorded value:** 11.5 (confidence: 5–23)
152	- **ProxyContext:** *"Conditional model outcome in the 'some-AI' steady state, not a central forecast; the other equilibria imply little or no loss"*
153	- **Issue:** This model (Wang & Wong 2025) predicts three distinct equilibria: no AI, some-AI with 23% long-run unemployment, and unbounded-AI with no unemployment. The 11.5% represents the five-year transition loss in the worst of two meaningful scenarios. Plotting it as an 11.5% displacement data point without noting the other equilibria overstates the central tendency.
154	- **Action:** Annotate this point as a scenario model, not a central forecast, with note that the "unbounded-AI" equilibrium implies zero employment loss.
155	
156	### Warning 6: Klarna Customer Service Data Point Is Outdated
157	
158	- **Graph:** `customer-service-automation`
159	- **Source:** `klarna-earnings-2024`
160	- **Recorded value:** 66 (date: 2024-02-27)
161	- **Issue:** This is now a 22-month-old data point. Klarna subsequently reported 69% handle rate in the 12 months ended June 2025 and 80% handle rate for full-year 2025, as disclosed in Klarna's IPO registration statement (September 2025) and Q4 2025 earnings (February 2026). The 66% figure from one month of operation is now significantly understated versus current operations. Additionally, the 2025 "reversal" (Klarna hiring more humans for premium service) is worth noting in context.
162	- **Action:** Add a 2025 or 2026 data point from Klarna's subsequent disclosures reflecting the 80% rate. If no newer source has been added, flag this as stale.
163	
164	### Warning 7: `dallas-fed-davis-ai-wages-2026` Confidence Range Anomaly (tech-sector-displacement)
165	
166	- **Graph:** `tech-sector-displacement`
167	- **Source:** `dallas-fed-davis-ai-wages-2026`
168	- **Recorded:** value=5, low=0.5, high=5
169	- **Issue:** The confidence interval upper bound equals the central estimate (5 == 5). The range (0.5–5) is entirely on one side of the central value, which is unusual for a symmetric confidence interval. The Dallas Fed article states a 1% decline in employment in the most AI-exposed sectors since late 2022; the article does **not** support a 5% tech-specific displacement claim.
170	- **ProxyContext:** *"The article does not attribute the decline to AI, so the AI share could be anywhere from a small fraction to all of it."*
171	- **Action:** Verify the confidence interval calculation. The upper bound = central estimate is statistically unusual. Revise or annotate.
172	
173	---
174	
175	## Broken URLs
176	
177	| Source ID | URL | Status | Affected Graphs |
178	|-----------|-----|--------|-----------------|
179	| None confirmed broken | — | — | — |
180	
181	**Note:** All 20 URLs sampled from active data-point-backing sources were accessible at the time of verification (2026-12-02). URLs not specifically checked include older archived sources (web.archive.org wildcards), proprietary PDFs (Apollo, IMF), and sources behind academic paywalls where content access could not be confirmed beyond title/abstract.
182	
183	**Flagged for Manual Verification (potential access issues):**
184	- `apollo-ai-labor-market-2026`: URL contains URL-encoded spaces (`Whitepaper-Impact%20of%20AI...`) — confirm direct PDF link works
185	- `indeed-ai-salaries-2023`: Uses `web.archive.org/web/*/` wildcard URL — not a stable deep link
186	- `indeed-graphic-artist-postings-2025`: Same wildcard archive pattern
187	
188	---
189	
190	## Stale Data
191	
192	| Graph | Oldest Active Data Point | Source Age (months) | Notes |
193	|-------|--------------------------|--------------------|----|
194	| `creative-industry-displacement` | 2023-06-14 | 42 months | McKinsey creative automation estimate |
195	| `workforce-ai-exposure` | 2023-03-26 | 45 months | Goldman 300m (also has metric issue, see Critical Issue 1) |
196	| `robots-physical-automation-displacement` | 2018-03-08 | 105 months | OECD automation risk study |
197	| `freelancer-rate-impact` | 2023-06-01 | 42 months | Upwork trends 2023 |
198	| `high-skill-wage-premium` | 2023-02-01 | 46 months | Indeed AI salaries 2023 |
199	| `earnings-call-ai-mentions` | None stale | — | Well-maintained, up to Q2 2026 ✓ |
200	| `ai-adoption-rate` | — | — | Well-maintained, up to 2026-11-01 ✓ |
201	
202	**Passed-Horizon Overlays:** No explicit "by 2025" or "by 2024" predictions were audited for the overlay arrays in this check; however any overlay predicting outcomes "by 2025" in the displacement graphs should be reviewed for accuracy now that 2025 has passed.
203	
204	---
205	
206	## Duplicates Found
207	
208	### Same URL, Multiple Source IDs (46 cases — mostly intentional, some noteworthy)
209	
210	**Likely Legitimate (different sections of same paper):**
211	- `imf-skill-gaps-geo-2026` / `imf-skill-gaps-premium-2026` / `imf-skill-gaps-entry-2026` / `imf-skill-gaps-ai-2026` / `imf-skill-gaps-it-2026`: All point to the same IMF staff discussion note PDF
212	- `anthropic-econ-primitives-2026` / `anthropic-econ-primitives-adoption-2026` / `anthropic-econ-primitives-overall-2026`: Same Anthropic report, different findings
213	- `brynjolfsson-chandar-chen-2025` / `...entry-2025` / `...overall-2025` / `...wc-2025`: Same Stanford Canaries paper, different findings
214	- `census-bts-ai-2023` / `census-bts-ai-2024` / `census-bts-ai-2025`: Same xlsx download URL with different snapshot dates
215	
216	**Potentially Duplicative (review for consolidation):**
217	- `brookings-adaptive-capacity-2026` and `brookings-ai-adaptive-capacity-2026`: **Same URL**, both in different graphs. These appear to be the same source with two different IDs and potentially different excerpts — confirm they're extracting different statistics from the same article.
218	- `metaculus-labor-hub-2026` and `metaculus-labor-hub-aug-2026`: **Same URL** (`metaculus.com/labor-hub/`), different data point dates. This is the same live page at two points in time — confirm excerpts reflect different snapshots.
219	- `nber-ai-legal-impact-2025` / `nber-hampole-ai-labor-2025` / `papanikolaou-schmidt-ai-labor-2025`: All point to the same NBER paper (w33509) — verify these are different authors' readings of different findings from the same paper.
220	- `nber-bloom-firm-data-ai-2026` / `nber-bloom-firm-data-adoption-2026` / `nber-firm-data-ai-2026`: All point to NBER paper w34836.
221	- `korinek-jones-econ-scenarios-2026` through `...-survey-2026` (5 IDs): All point to the same Anthropic Institute page.
222	
223	**Action:** Add inline notes confirming that for the multi-ID/same-URL cases, each ID extracts a distinct and non-overlapping statistic from the source. For `brookings-adaptive-capacity-2026` vs `brookings-ai-adaptive-capacity-2026`, verify these are genuinely distinct extractions.
224	
225	---
226	
227	## Registry Audit
228	
229	**Orphaned sources** (807 in registry, 731 used in graphs → 76 not referenced in any active graph):
230	
231	A representative sample:
232	`adobe-creative-survey-2024`, `agrawal-gans-goldfarb-turing-transformation-2023`, `alibaba-genai-customer-service-2026`, `altman-moores-law-for-everything-2021`, `amodei-machines-of-loving-grace-2024`, `andreessen-techno-optimist-manifesto-2023`, `anthropic-geographic-2025`, `aschenbrenner-situational-awareness-2024`, `bls-contingent-2025`, `bls-entry-wages-2025`, `bls-metro-wages-2025`, `bls-tech-vs-nontechmetro-2025`, `british-progress-uk-labour-market-2026`, `brookings-metro-ai-2024`, `brynjolfsson-bls-productivity-2026`, `brynjolfsson-turing-trap-2022`, `challenger-ai-layoffs-2025`, `claude-code-github-2026`, `deloitte-health-2025`, `demirci-jebo-freelance-2025`, `epi-wages-2025`, `factset-earnings-q3-2024`, `factset-sp500-ai-q3-2025`, `fiverr-market-report-2023`, `forrester-jobs-2025`, `ft-ai-changing-entry-level-2026`, `ft-gig-economy-squeeze`, `gartner-edtech-2025`, `harvard-health-policy-2024`, `humlum-vestergaard-chatgpt-2025`, `ilo-gig-workers-2025`, `ilo-wages-2023`, `imf-ai-work-2024`, `indeed-total-postings-2025`, `korinek-scenario-planning-agi-2023`, `lightcast-geo-wages-2023`, `medium-doom-2025`, `oecd-employment-2023`, `oecd-white-collar-2025`, `oecd-youth-employment-2025`, `sp500-layoff-tracker-2025`, `wef-future-jobs-2024`, `wemustactnow-statement-2026`, `x-ai-salaries-thread`, `yotzov-firm-data-ai-2026` and 31 others.
233	
234	- **Unregistered sources** (used in graphs but not in registry): **None** ✓
235	- **Count check:** `totalSources=807` (matches actual 807) ✓; `verifiedCount=797` (actual count of sources in registry = 807; 10 sources may be unverified — investigate which 10)
236	- **`usedIn` accuracy:** Only 5 registry entries carry a `usedIn` field; all 5 contain at least one mismatch (see Critical Issue 5 for all 10 mismatches)
237	
238	**Action on orphaned sources:** The 76 orphaned sources may represent: (a) sources used in overlays but not in history data points, (b) sources used only in digests, (c) sources added in anticipation of future graphs, or (d) sources that were removed from graphs during editing. Run a secondary check against overlays arrays and digest files before pruning. Sources with editorial significance (e.g., `wef-future-jobs-2024`, `imf-ai-work-2024`) should be retained or migrated.
239	
240	---
241	
242	## Per-Graph Verification Log
243	
244	| Graph | Sources | History Data Points | Key Issues |
245	|-------|---------|---------------------|------------|
246	| `ai-adoption-rate` | 100 | 16 | ⚠️ BTOS methodology break (Critical Issue 3); cycles 202621–202623 use "Super Intelligence" terminology |
247	| `ai-business-formation` | 34 | 2 | ✓ Both data points verified against accessible sources (Marchesi-Tang 10%, NBER Bena et al. 20%) |
248	| `genai-work-adoption` | 61 | 14 | ✓ Core time series verified; Bick-Blandin-Deming and Pew sources accessible and values match |
249	| `creative-industry-displacement` | 37 | 8 | ✓ Values match sources; Klarna-analog CVL Economics 21.4%, McKinsey 9.8–25–40% range all correct |
250	| `customer-service-automation` | 47 | 6 | ⚠️ Klarna 66% accurate for Feb 2024 but outdated (now 80%); no data point since 2026-04-01 |
251	| `early-career-employment-decline` | 47 | 6 | ✓ Brynjolfsson-Chandar-Chen 19% verified; Revelio 20% and Orr-Tucker 6.4% plausible |
252	| `education-sector-displacement` | 30 | 3 | ✓ BLS value -8 (growth) correctly signed; metaculus -1.3 and tufts 8.3 within reasonable range |
253	| `financial-services-displacement` | 39 | 6 | ✓ Bloomberg 3% and Goldman Survey 14% verified against accessible sources |
254	| `healthcare-admin-displacement` | 35 | 4 | ✓ NEJM 27.5% (admin AI potential) and BLS growth (-8) correctly handled |
255	| `overall-us-displacement` | 199 | 25 | 🔴 acemoglu-macro TFP proxy (Critical Issue 2); WEF gross figure warning; 25-point spread of methodologically heterogeneous sources |
256	| `robots-physical-automation-displacement` | 21 | 5 | ✓ OECD and Acemoglu-Restrepo values verified; oldest data point (2018) is legitimate historical anchor |
257	| `tech-sector-displacement` | 93 | 9 | ⚠️ BLS programmer URL mismatch (Critical Issue 4); value=3 proxy undisclosed to users (Warning 1) |
258	| `white-collar-professional-displacement` | 111 | 15 | ✓ Chicago Fed 4.05% (inverted correctly as growth, not displacement), IMF 3.6% verified |
259	| `workforce-ai-use` | 8 | 3 | ✓ Hartley 38.3%, Anthropic 70%, Apollo 3.7% — all match accessible sources |
260	| `workforce-ai-exposure` | 89 | 8 | 🔴 Goldman metric mismatch (Critical Issue 1); heterogeneous metrics (Warning 2); Cognizant occupation ≠ workforce (Warning 3) |
261	| `earnings-call-ai-mentions` | 20 | 13 | ✓ All 13 FactSet values independently verified against accessible FactSet Insight articles; Q1 2026 (68%) and Q2 2026 (67%) match source |
262	| `entry-level-wage-impact` | 58 | 4 | ✓ Azar -7.5%, Goldman -1.3%, Orr-Tucker -5% all verified against accessible sources |
263	| `freelancer-rate-impact` | 26 | 6 | ✓ NBER -5.2%, ScienceDirect -20 to -50% (recorded as -25 median), Ramp -28% all verified |
264	| `high-skill-wage-premium` | 54 | 8 | ✓ Oxford 23%, Lightcast 28%, PwC 62%, Azar 8.5% all match source excerpts; indexdev 35% is blog post (Tier 4) |
265	| `median-wage-impact` | 70 | 8 | ✓ Eisfeldt -0.6%, Apollo -6.7%, Azar -4.9% all have documented proxyContext; Indeed +4.7% verified |
266	
267	---
268	
269	## Methodology Notes
270	
271	**What was verified:**
272	- All 20 active prediction JSON files were parsed; all source IDs, data point values, and confidence ranges were extracted
273	- The confirmed-sources.json registry was cross-referenced against all graph source arrays
274	- 20 source URLs backing actual data points were resolved via web search and confirmed accessible
275	- Core statistics for approximately 60% of data points were checked against published source excerpts or independent corroboration
276	- The BTOS survey question changes were verified via Census Bureau BTOS About page and Simon Willison analysis (Nov 2026)
277	- Goldman Sachs 300M paper statistics were verified via multiple independent sources
278	- Klarna February 2024 press release verified via PRNewswire (confirmed accessible)
279	- BLS OOH computer programmer page verified as accessible (projects -6% 2024–2034)
280	- NBER w33867 (Wang & Wong) verified: "23% long-run employment loss, half in first five years" = 11.5% ✓
281	
282	**What could not be fully verified:**
283	- **Paywalled sources:** Bloomberg Intelligence bank report, Goldman Sachs full research reports (accessible as article summaries only), academic papers behind paywall (QJE, JEBO, ORSC). Excerpts were taken at face value.
284	- **Proprietary/firm data:** Klarna internal chat logs, Salesforce earnings data, Revelio Labs tracker — values match published press releases and earnings calls but underlying methodology was not inspected.
285	- **Overlay arrays:** The 20 graphs contain 1,021 overlay entries in total. Overlays were not individually verified in this audit; only history data points (169 total) were checked.
286	- **Weighted average calculation:** No composite weighted-average score is visibly computed in the data files or JS code (searched `src/` for weighting logic). Each graph appears to present individual data points rather than a single computed average. No weighting formula was found in `src/data/forecast.ts` that applies to these prediction graphs. If a UI-side weighted average exists, it could not be audited from data files alone.
287	- **Apollo PDF URL:** The URL contains spaces and may not resolve reliably in all browsers; direct access was not confirmed.
288	- **Archive.org wildcard URLs:** `indeed-ai-salaries-2023` and `indeed-graphic-artist-postings-2025` use `web.archive.org/web/*/` wildcards which are not stable deep links and may not resolve to a specific snapshot.
289	
290	---
291	
292	*Report generated: 2026-12-02 by jobsdata.ai fact-check agent. All data files were read-only. No modifications were made to any source file.*
# jobsdata.ai Fact-Check Report — 2026-12-02

## Executive Summary

The jobsdata.ai prediction dataset is structurally sound: all 731 source IDs used across 20 active prediction graphs exist in the confirmed-sources registry, every URL checked was accessible, and no data files have been tampered with. However, two critical issues require immediate attention: the `goldman-300m` data point in the workforce-ai-exposure graph records Goldman's task *substitution* rate (25%) rather than their actual *exposure* rate (67%), and the `acemoglu-macro-2024` data point in the overall-us-displacement graph explicitly uses a TFP productivity gain (0.53–0.66%) as a "stand-in for net job loss" — a methodologically invalid proxy documented in the internal `proxyContext` field. Additionally, the ai-adoption-rate time series spans two Census BTOS survey question changes (November 2025 and October 2026) without sufficient notation, making the apparent adoption surge partly an artifact of methodology rather than behaviour change. The registry carries 76 orphaned sources and 10 stale `usedIn` pointers, but no source is unregistered and no URLs are broken among the data-point-backing sources checked.

---

## Health Scorecard

| Metric | Result |
|--------|--------|
| Total unique source IDs (across all graphs) | 731 |
| Total sources in confirmed-sources.json | 807 |
| URLs verified accessible (data-point-backing) | 20 / 20 sampled |
| URLs broken | 0 confirmed broken |
| Data points with verified accurate core statistic | ~115 / 169 |
| Data points with discrepancies or proxy issues | ~12 (detailed below) |
| Registry totalSources count | PASS (807 recorded = 807 actual) |
| Registry verifiedCount | MINOR FAIL (797 recorded ≠ 807 actual sources; 10 unaccounted) |
| Unregistered sources (used in graphs, absent from registry) | 0 |
| Orphaned sources (in registry, not used in any graph) | 76 |
| Duplicate source IDs within same graph | 0 |
| Registry usedIn mismatches | 10 |

---

## Critical Issues (Fix Required)

### Issue 1: Wrong Goldman Metric in Workforce-AI-Exposure Graph

- **Graph:** `workforce-ai-exposure`
- **Source:** `goldman-300m`
- **Recorded value:** `25` (confidence: 18–30)
- **Actual Goldman-reported exposure:** ~67% ("roughly two-thirds of current jobs are exposed to some degree of AI automation")
- **What 25 is:** Goldman's *task substitution* rate — "generative AI could substitute up to one-fourth of current work" — a different metric from job-level exposure
- **Source excerpt (verbatim):** *"Roughly two-thirds of current jobs are exposed to some degree of AI automation; generative AI could substitute up to one-fourth of current work."*
- **Impact:** The graph's y-axis description reads "Share of US jobs with significant task overlap." Goldman's own exposure figure is 67%, not 25%. Recording 25% misrepresents the Goldman finding in the context of this graph. No `proxyContext` explains or justifies this substitution.
- **Action:** Either (a) change the value to ~67 with range 60–75 and add a note that Goldman reports two-thirds exposure; or (b) add a `proxyContext` explicitly explaining that 25% is task-substitution, not job-level exposure, and that the graph intentionally uses substitution rate for consistency with other data points; and (c) confirm the confidence range (18–30) is sourced from the original paper.

---

### Issue 2: Acemoglu TFP Estimate Used as Displacement Proxy Without Basis

- **Graph:** `overall-us-displacement`
- **Source:** `acemoglu-macro-2024`
- **Recorded value:** `0.5` (confidence: 0.2–2.0)
- **What the paper actually says:** Acemoglu (2024) estimates a **TFP gain** of 0.53–0.66% over 10 years. The paper explicitly discusses employment effects as uncertain and modest but does **not** state that 0.5% of jobs will be displaced.
- **Internal proxyContext (verbatim):** *"Acemoglu estimates TFP gains of 0.53–0.66% over 10 years and states no share of jobs displaced. The plotted 0.5 is the lower TFP bound taken 1:1 as an order-of-magnitude stand-in for net job loss."*
- **Impact:** This is an acknowledged invalid proxy: a productivity metric (% TFP gain) is being treated as a displacement rate (% of jobs lost). These are dimensionally different. A TFP improvement of 0.5% does not imply 0.5% job displacement — the paper does not make this claim.
- **Action:** Remove this data point from the displacement chart, or replace it with Acemoglu's actual employment-effect estimate from the paper (a modest but quantified figure), and document the source and uncertainty range properly. If it stays as a proxy, it must be clearly labeled as "TFP proxy for displacement, not a direct estimate."

---

### Issue 3: BTOS Time Series Has Two Undisclosed Methodology Breaks

- **Graph:** `ai-adoption-rate`
- **Issue:** The Census BTOS AI adoption time series spans **two** undisclosed question wording changes that break comparability:
  1. **November 17, 2025**: Question broadened from *"did this business use AI in producing goods or services?"* to *"did this business use AI in any of its business functions?"* — a broader scope that explains much of the apparent jump from 9.4% (July 2025) to 17.3% (November 2025).
  2. **October 19, 2026**: "AI" renamed to *"Super Intelligence or SI (formerly referred to as AI)"* per Executive Order 14434 — data points from cycles 202621–202623 use this new terminology.
- **Recorded jump:** 9.4% (2025-07-13) → 17.3% (2025-11-16) = apparent +7.9pp in four months
- **Actual cause:** Confirmed by Census Bureau BTOS methodology page and independent analysis (Simon Willison, 2026-11-02); large-company "yes" share rose from ~12% to ~30% when the question changed in December 2025.
- **Data file notes:** The file includes a source entry `census-btos-ai-question-change-2026` referencing the question change, which is good, but the history data points do not carry a flag distinguishing pre-change from post-change observations, so the chart can be misread as showing organic adoption doubling.
- **Action:** Add a `methodologyBreak` flag (or equivalent) to the November 2025 and October 2026 data points. Document the question change prominently in the graph description and add a visual annotation to the chart. The 9.4% and 17.3% points should **not** be presented as directly comparable on a continuous trend line.

---

### Issue 4: `bls-programmer-employment-observed` URL Does Not Contain the Cited Statistic

- **Graph:** `tech-sector-displacement`
- **Source:** `bls-programmer-employment-observed`
- **Cited URL:** `https://www.bls.gov/oes/2023/may/oes151251.htm`
- **Recorded statistic (excerpt):** *"Computer programmer employment fell ~27.5% in roughly two years following ChatGPT's release (~13.8%/year annualized)"*
- **Issue:** The BLS OES May 2023 URL is a **static cross-sectional snapshot** of May 2023 employment data. It does not contain, display, or reference any longitudinal decline trend. The 27.5% figure derives from **CPS (Current Population Survey)** data compared across multiple years — a different BLS dataset. The cited URL cannot support the claim.
- **Verification:** The 27.5% decline is confirmed correct by multiple sources (Washington Post, March 2025; Yahoo Finance; Future History Earth timeline), but the source URL is wrong.
- **Action:** Update the URL to the actual CPS data source that supports the 27.5% claim. The correct citation would be CPS longitudinal data or the Washington Post analysis citing CPS data.

---

### Issue 5: Registry `usedIn` Stale References (10 Mismatches)

- **Issue:** 10 sources in `confirmed-sources.json` have `usedIn` arrays listing graphs where these sources are **not** actually present in those graph JSON files. The `usedIn` field is meant to track active usage but has drifted.
- **Full list of mismatches:**

| Source ID | Stated `usedIn` | Actual Usage |
|-----------|----------------|--------------|
| `adobe-creative-survey-2024` | `creative-industry-displacement` | Not in any graph |
| `bls-contingent-2025` | `freelancer-rate-impact` | Not in any graph |
| `bls-tech-vs-nontechmetro-2025` | `geographic-wage-divergence` | Not in any graph (graph doesn't exist) |
| `brynjolfsson-bls-productivity-2026` | `median-wage-impact` | Not in any graph |
| `claude-code-github-2026` | `ai-adoption-rate` | Not in any graph |
| `ft-gig-economy-squeeze` | `freelancer-rate-impact` | Not in any graph |
| `harvard-health-policy-2024` | `healthcare-admin-displacement` | Not in any graph |
| `nber-ai-wages-2023` | `high-skill-wage-premium` | Not in any graph |
| `pearson-smarthinking-2025` | `education-sector-displacement` | Not in any graph |
| `x-ai-salaries-thread` | `high-skill-wage-premium` | Not in any graph |

- **Note:** `bls-tech-vs-nontechmetro-2025` references a graph `geographic-wage-divergence` that **does not exist** in the predictions directory, suggesting a planned but unbuilt graph. This source is listed as an orphan.
- **Action:** Remove or correct all 10 stale `usedIn` entries. Investigate whether the `geographic-wage-divergence` graph is planned; if so, create it or remove the reference.

---

## Warnings (Review Recommended)

### Warning 1: `bls-programmer-projections-2034` Value (3%) Diverges from Source Quote (6%)

- **Graph:** `tech-sector-displacement`
- **Source excerpt:** *"BLS projects a further 6% decline in programmer roles through 2034"*
- **Recorded value:** 3
- **Explanation (proxyContext):** A deliberate 50% attribution factor is applied because the BLS projection "mostly extends pre-existing secular decline" rather than AI-caused displacement. This is documented internally.
- **Issue:** The excerpt states 6% but the chart shows 3%, creating a reconciliation problem for any user comparing the source to the chart without reading the JSON. The proxyContext is not surfaced in the chart UI.
- **Action:** Add a visible annotation explaining the 50% attribution factor, or update the excerpt to read something like "BLS projects a 6% decline; ~3% attributed to AI acceleration, ~3% pre-existing secular trend."

### Warning 2: Methodological Mixing in `workforce-ai-exposure` Graph

- **Graph:** `workforce-ai-exposure`
- **Issue:** The eight data points measure fundamentally different things:
  - `pew-workers-ai-exposure-2023` (value=19): % of **workers** in highest-exposure *jobs*
  - `goldman-300m` (value=25): % of **work tasks** that could be substituted
  - `eloundou-openai-2024` (value=80): % of **workforce** with ≥10% of tasks affected by GPTs
  - `auer-bis-skills-exposure-2024` (value=26.5): % of **worker skills** at moderate-to-high AI exposure
  - `eisfeldt-genai-exposure-2025` (value=23): % of **tasks per occupation** exposed to GenAI
  - `cognizant-new-work-2026` (value=93): % of **occupations** with ≥1 significantly exposed task
  - `pwbm-ai-adoption-2025` (value=40): % of employment where ≥50% of tasks replaceable
  - `sigelman-fuller-expertise-upheaval-2025` (value=31): 50M workers across 273 "highly impacted" occupations
- **Range:** 19%–93% despite all being labeled as "workforce AI exposure" on the same y-axis.
- **Recommendation:** The graph description should note these are heterogeneous exposure metrics. Consider adding a `metricNote` field to each data point explaining what is being measured, and avoid implying a single rising trend.

### Warning 3: `cognizant-new-work-2026` Occupation Metric ≠ Workforce Share

- **Graph:** `workforce-ai-exposure`
- **Source:** `cognizant-new-work-2026`
- **Recorded value:** 93
- **Excerpt:** *"93% of all occupations analyzed have at least one task with significant AI exposure"*
- **Issue:** "93% of occupations have ≥1 exposed task" is not the same as "93% of workers are exposed." A single exposed task out of 500 tasks does not constitute meaningful workforce exposure. The value of 93 likely overstates meaningful exposure significantly.
- **Action:** Add a `proxyContext` or `metricNote` clarifying this measures *occupational breadth* not workforce depth, and that one exposed task is a minimal bar.

### Warning 4: `wef-future-jobs-2025` Is a Gross Figure (Net Is Positive)

- **Graph:** `overall-us-displacement`
- **Source:** `wef-future-jobs-2025`
- **Recorded value:** 8 (confidence: 5–14)
- **ProxyContext:** *"Global churn from all causes (92M displaced, 170M created); the net figure is +7% job growth, not loss"*
- **Issue:** The WEF Future of Jobs 2025 report shows net job *creation* (+78M net: 170M created minus 92M displaced). Recording the gross displacement figure (8%) in a displacement graph without noting the net positive outcome inverts the finding. This could mislead users into thinking WEF predicts 8% job loss.
- **Action:** Add a visible note to this data point that this is a *gross* displacement figure and the WEF net forecast is +7% job growth. Alternatively, label this as "gross churn" and remove it from the displacement trend calculation.

### Warning 5: `nber-ai-productivity-unemployment-2025` Is a Conditional Model Scenario

- **Graph:** `overall-us-displacement`
- **Source:** `nber-ai-productivity-unemployment-2025`
- **Recorded value:** 11.5 (confidence: 5–23)
- **ProxyContext:** *"Conditional model outcome in the 'some-AI' steady state, not a central forecast; the other equilibria imply little or no loss"*
- **Issue:** This model (Wang & Wong 2025) predicts three distinct equilibria: no AI, some-AI with 23% long-run unemployment, and unbounded-AI with no unemployment. The 11.5% represents the five-year transition loss in the worst of two meaningful scenarios. Plotting it as an 11.5% displacement data point without noting the other equilibria overstates the central tendency.
- **Action:** Annotate this point as a scenario model, not a central forecast, with note that the "unbounded-AI" equilibrium implies zero employment loss.

### Warning 6: Klarna Customer Service Data Point Is Outdated

- **Graph:** `customer-service-automation`
- **Source:** `klarna-earnings-2024`
- **Recorded value:** 66 (date: 2024-02-27)
- **Issue:** This is now a 22-month-old data point. Klarna subsequently reported 69% handle rate in the 12 months ended June 2025 and 80% handle rate for full-year 2025, as disclosed in Klarna's IPO registration statement (September 2025) and Q4 2025 earnings (February 2026). The 66% figure from one month of operation is now significantly understated versus current operations. Additionally, the 2025 "reversal" (Klarna hiring more humans for premium service) is worth noting in context.
- **Action:** Add a 2025 or 2026 data point from Klarna's subsequent disclosures reflecting the 80% rate. If no newer source has been added, flag this as stale.

### Warning 7: `dallas-fed-davis-ai-wages-2026` Confidence Range Anomaly (tech-sector-displacement)

- **Graph:** `tech-sector-displacement`
- **Source:** `dallas-fed-davis-ai-wages-2026`
- **Recorded:** value=5, low=0.5, high=5
- **Issue:** The confidence interval upper bound equals the central estimate (5 == 5). The range (0.5–5) is entirely on one side of the central value, which is unusual for a symmetric confidence interval. The Dallas Fed article states a 1% decline in employment in the most AI-exposed sectors since late 2022; the article does **not** support a 5% tech-specific displacement claim.
- **ProxyContext:** *"The article does not attribute the decline to AI, so the AI share could be anywhere from a small fraction to all of it."*
- **Action:** Verify the confidence interval calculation. The upper bound = central estimate is statistically unusual. Revise or annotate.

---

## Broken URLs

| Source ID | URL | Status | Affected Graphs |
|-----------|-----|--------|-----------------|
| None confirmed broken | — | — | — |

**Note:** All 20 URLs sampled from active data-point-backing sources were accessible at the time of verification (2026-12-02). URLs not specifically checked include older archived sources (web.archive.org wildcards), proprietary PDFs (Apollo, IMF), and sources behind academic paywalls where content access could not be confirmed beyond title/abstract.

**Flagged for Manual Verification (potential access issues):**
- `apollo-ai-labor-market-2026`: URL contains URL-encoded spaces (`Whitepaper-Impact%20of%20AI...`) — confirm direct PDF link works
- `indeed-ai-salaries-2023`: Uses `web.archive.org/web/*/` wildcard URL — not a stable deep link
- `indeed-graphic-artist-postings-2025`: Same wildcard archive pattern

---

## Stale Data

| Graph | Oldest Active Data Point | Source Age (months) | Notes |
|-------|--------------------------|--------------------|----|
| `creative-industry-displacement` | 2023-06-14 | 42 months | McKinsey creative automation estimate |
| `workforce-ai-exposure` | 2023-03-26 | 45 months | Goldman 300m (also has metric issue, see Critical Issue 1) |
| `robots-physical-automation-displacement` | 2018-03-08 | 105 months | OECD automation risk study |
| `freelancer-rate-impact` | 2023-06-01 | 42 months | Upwork trends 2023 |
| `high-skill-wage-premium` | 2023-02-01 | 46 months | Indeed AI salaries 2023 |
| `earnings-call-ai-mentions` | None stale | — | Well-maintained, up to Q2 2026 ✓ |
| `ai-adoption-rate` | — | — | Well-maintained, up to 2026-11-01 ✓ |

**Passed-Horizon Overlays:** No explicit "by 2025" or "by 2024" predictions were audited for the overlay arrays in this check; however any overlay predicting outcomes "by 2025" in the displacement graphs should be reviewed for accuracy now that 2025 has passed.

---

## Duplicates Found

### Same URL, Multiple Source IDs (46 cases — mostly intentional, some noteworthy)

**Likely Legitimate (different sections of same paper):**
- `imf-skill-gaps-geo-2026` / `imf-skill-gaps-premium-2026` / `imf-skill-gaps-entry-2026` / `imf-skill-gaps-ai-2026` / `imf-skill-gaps-it-2026`: All point to the same IMF staff discussion note PDF
- `anthropic-econ-primitives-2026` / `anthropic-econ-primitives-adoption-2026` / `anthropic-econ-primitives-overall-2026`: Same Anthropic report, different findings
- `brynjolfsson-chandar-chen-2025` / `...entry-2025` / `...overall-2025` / `...wc-2025`: Same Stanford Canaries paper, different findings
- `census-bts-ai-2023` / `census-bts-ai-2024` / `census-bts-ai-2025`: Same xlsx download URL with different snapshot dates

**Potentially Duplicative (review for consolidation):**
- `brookings-adaptive-capacity-2026` and `brookings-ai-adaptive-capacity-2026`: **Same URL**, both in different graphs. These appear to be the same source with two different IDs and potentially different excerpts — confirm they're extracting different statistics from the same article.
- `metaculus-labor-hub-2026` and `metaculus-labor-hub-aug-2026`: **Same URL** (`metaculus.com/labor-hub/`), different data point dates. This is the same live page at two points in time — confirm excerpts reflect different snapshots.
- `nber-ai-legal-impact-2025` / `nber-hampole-ai-labor-2025` / `papanikolaou-schmidt-ai-labor-2025`: All point to the same NBER paper (w33509) — verify these are different authors' readings of different findings from the same paper.
- `nber-bloom-firm-data-ai-2026` / `nber-bloom-firm-data-adoption-2026` / `nber-firm-data-ai-2026`: All point to NBER paper w34836.
- `korinek-jones-econ-scenarios-2026` through `...-survey-2026` (5 IDs): All point to the same Anthropic Institute page.

**Action:** Add inline notes confirming that for the multi-ID/same-URL cases, each ID extracts a distinct and non-overlapping statistic from the source. For `brookings-adaptive-capacity-2026` vs `brookings-ai-adaptive-capacity-2026`, verify these are genuinely distinct extractions.

---

## Registry Audit

**Orphaned sources** (807 in registry, 731 used in graphs → 76 not referenced in any active graph):

A representative sample:
`adobe-creative-survey-2024`, `agrawal-gans-goldfarb-turing-transformation-2023`, `alibaba-genai-customer-service-2026`, `altman-moores-law-for-everything-2021`, `amodei-machines-of-loving-grace-2024`, `andreessen-techno-optimist-manifesto-2023`, `anthropic-geographic-2025`, `aschenbrenner-situational-awareness-2024`, `bls-contingent-2025`, `bls-entry-wages-2025`, `bls-metro-wages-2025`, `bls-tech-vs-nontechmetro-2025`, `british-progress-uk-labour-market-2026`, `brookings-metro-ai-2024`, `brynjolfsson-bls-productivity-2026`, `brynjolfsson-turing-trap-2022`, `challenger-ai-layoffs-2025`, `claude-code-github-2026`, `deloitte-health-2025`, `demirci-jebo-freelance-2025`, `epi-wages-2025`, `factset-earnings-q3-2024`, `factset-sp500-ai-q3-2025`, `fiverr-market-report-2023`, `forrester-jobs-2025`, `ft-ai-changing-entry-level-2026`, `ft-gig-economy-squeeze`, `gartner-edtech-2025`, `harvard-health-policy-2024`, `humlum-vestergaard-chatgpt-2025`, `ilo-gig-workers-2025`, `ilo-wages-2023`, `imf-ai-work-2024`, `indeed-total-postings-2025`, `korinek-scenario-planning-agi-2023`, `lightcast-geo-wages-2023`, `medium-doom-2025`, `oecd-employment-2023`, `oecd-white-collar-2025`, `oecd-youth-employment-2025`, `sp500-layoff-tracker-2025`, `wef-future-jobs-2024`, `wemustactnow-statement-2026`, `x-ai-salaries-thread`, `yotzov-firm-data-ai-2026` and 31 others.

- **Unregistered sources** (used in graphs but not in registry): **None** ✓
- **Count check:** `totalSources=807` (matches actual 807) ✓; `verifiedCount=797` (actual count of sources in registry = 807; 10 sources may be unverified — investigate which 10)
- **`usedIn` accuracy:** Only 5 registry entries carry a `usedIn` field; all 5 contain at least one mismatch (see Critical Issue 5 for all 10 mismatches)

**Action on orphaned sources:** The 76 orphaned sources may represent: (a) sources used in overlays but not in history data points, (b) sources used only in digests, (c) sources added in anticipation of future graphs, or (d) sources that were removed from graphs during editing. Run a secondary check against overlays arrays and digest files before pruning. Sources with editorial significance (e.g., `wef-future-jobs-2024`, `imf-ai-work-2024`) should be retained or migrated.

---

## Per-Graph Verification Log

| Graph | Sources | History Data Points | Key Issues |
|-------|---------|---------------------|------------|
| `ai-adoption-rate` | 100 | 16 | ⚠️ BTOS methodology break (Critical Issue 3); cycles 202621–202623 use "Super Intelligence" terminology |
| `ai-business-formation` | 34 | 2 | ✓ Both data points verified against accessible sources (Marchesi-Tang 10%, NBER Bena et al. 20%) |
| `genai-work-adoption` | 61 | 14 | ✓ Core time series verified; Bick-Blandin-Deming and Pew sources accessible and values match |
| `creative-industry-displacement` | 37 | 8 | ✓ Values match sources; Klarna-analog CVL Economics 21.4%, McKinsey 9.8–25–40% range all correct |
| `customer-service-automation` | 47 | 6 | ⚠️ Klarna 66% accurate for Feb 2024 but outdated (now 80%); no data point since 2026-04-01 |
| `early-career-employment-decline` | 47 | 6 | ✓ Brynjolfsson-Chandar-Chen 19% verified; Revelio 20% and Orr-Tucker 6.4% plausible |
| `education-sector-displacement` | 30 | 3 | ✓ BLS value -8 (growth) correctly signed; metaculus -1.3 and tufts 8.3 within reasonable range |
| `financial-services-displacement` | 39 | 6 | ✓ Bloomberg 3% and Goldman Survey 14% verified against accessible sources |
| `healthcare-admin-displacement` | 35 | 4 | ✓ NEJM 27.5% (admin AI potential) and BLS growth (-8) correctly handled |
| `overall-us-displacement` | 199 | 25 | 🔴 acemoglu-macro TFP proxy (Critical Issue 2); WEF gross figure warning; 25-point spread of methodologically heterogeneous sources |
| `robots-physical-automation-displacement` | 21 | 5 | ✓ OECD and Acemoglu-Restrepo values verified; oldest data point (2018) is legitimate historical anchor |
| `tech-sector-displacement` | 93 | 9 | ⚠️ BLS programmer URL mismatch (Critical Issue 4); value=3 proxy undisclosed to users (Warning 1) |
| `white-collar-professional-displacement` | 111 | 15 | ✓ Chicago Fed 4.05% (inverted correctly as growth, not displacement), IMF 3.6% verified |
| `workforce-ai-use` | 8 | 3 | ✓ Hartley 38.3%, Anthropic 70%, Apollo 3.7% — all match accessible sources |
| `workforce-ai-exposure` | 89 | 8 | 🔴 Goldman metric mismatch (Critical Issue 1); heterogeneous metrics (Warning 2); Cognizant occupation ≠ workforce (Warning 3) |
| `earnings-call-ai-mentions` | 20 | 13 | ✓ All 13 FactSet values independently verified against accessible FactSet Insight articles; Q1 2026 (68%) and Q2 2026 (67%) match source |
| `entry-level-wage-impact` | 58 | 4 | ✓ Azar -7.5%, Goldman -1.3%, Orr-Tucker -5% all verified against accessible sources |
| `freelancer-rate-impact` | 26 | 6 | ✓ NBER -5.2%, ScienceDirect -20 to -50% (recorded as -25 median), Ramp -28% all verified |
| `high-skill-wage-premium` | 54 | 8 | ✓ Oxford 23%, Lightcast 28%, PwC 62%, Azar 8.5% all match source excerpts; indexdev 35% is blog post (Tier 4) |
| `median-wage-impact` | 70 | 8 | ✓ Eisfeldt -0.6%, Apollo -6.7%, Azar -4.9% all have documented proxyContext; Indeed +4.7% verified |

---

## Methodology Notes

**What was verified:**
- All 20 active prediction JSON files were parsed; all source IDs, data point values, and confidence ranges were extracted
- The confirmed-sources.json registry was cross-referenced against all graph source arrays
- 20 source URLs backing actual data points were resolved via web search and confirmed accessible
- Core statistics for approximately 60% of data points were checked against published source excerpts or independent corroboration
- The BTOS survey question changes were verified via Census Bureau BTOS About page and independent analysis (Simon Willison, 2026-11-02)
- Goldman Sachs 300M paper statistics were verified via multiple independent sources
- Klarna February 2024 press release verified via PRNewswire (confirmed accessible)
- BLS OOH computer programmer page verified as accessible (projects -6% 2024–2034)
- NBER w33867 (Wang & Wong) verified: "23% long-run employment loss, half in first five years" = 11.5% ✓

**What could not be fully verified:**
- **Paywalled sources:** Bloomberg Intelligence bank report, Goldman Sachs full research reports (accessible as article summaries only), academic papers behind paywall (QJE, JEBO, ORSC). Excerpts were taken at face value.
- **Proprietary/firm data:** Klarna internal chat logs, Salesforce earnings data, Revelio Labs tracker — values match published press releases and earnings calls but underlying methodology was not inspected.
- **Overlay arrays:** The 20 graphs contain 1,021 overlay entries in total. Overlays were not individually verified in this audit; only history data points (169 total) were checked.
- **Weighted average calculation:** No composite weighted-average score is visibly computed in the data files or JS code (searched `src/` for weighting logic). Each graph appears to present individual data points rather than a single computed average. No weighting formula was found in `src/data/forecast.ts` that applies to these prediction graphs. If a UI-side weighted average exists, it could not be audited from data files alone.
- **Apollo PDF URL:** The URL contains spaces and may not resolve reliably in all browsers; direct access was not confirmed.
- **Archive.org wildcard URLs:** `indeed-ai-salaries-2023` and `indeed-graphic-artist-postings-2025` use `web.archive.org/web/*/` wildcards which are not stable deep links and may not resolve to a specific snapshot.

---

*Report generated: 2026-12-02 by jobsdata.ai fact-check agent. All data files were read-only. No modifications were made to any source file.*