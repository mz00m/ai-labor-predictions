/**
 * Static site content for chatbot grounding.
 *
 * Extracted from page components so the chatbot can answer questions
 * about methodology, the J-curve, history, signals, and prediction context
 * without needing to parse JSX at runtime.
 */

/** About page and methodology content */
export const ABOUT_CONTENT = `# About jobsdata.ai

## Mission
JobsData brings together studies, surveys, job postings and payroll records to track forecasts about jobs and pay. Workers, students and parents can compare careers and tasks. Educators, workforce leaders, funders and policymakers can use the research to inform training decisions.

## Who Built It
Matt Zieger started JobsData in February 2026 to give his kids better career advice as they approach college and make sense of the research on AI and the economy. As Chief Programs Officer at GitLab Foundation, he led the AI for Economic Opportunity Fund and co-founded Opportunity AI. In October 2026, Matt joined OpenAI and handed daily research and site updates to his ChatGPT Dot as an experiment. JobsData remains Matt’s independent project. OpenAI has no affiliation with the site and does not endorse it. Gob is the on-site research guide.

## Methodology

### How legacy weighted estimates work
Some older chart summaries blend eligible source values. National employment, early-career and typical-pay detail pages do not show a blended headline. With a repeated observed survey series, the summary uses the latest eligible reading rather than averaging vintages. See /methodology#weighted-average.
- Tier weight: 4x, 2x, 1x, 0.5x, respectively.
- Recency: 1.0x to 1.5x across eligible dates (1.0x when all dates match).
- Where reported, sample size has a log-scaled multiplier from 1.0x to 2.0x. Unknown sample sizes are neutral.
- Flagged proxy values get 0.5x. Multiplying these weights cannot make unlike quantities comparable.
- Weighted estimate = sum of each eligible value times its weight, divided by the sum of the weights. This is not a causal effect or a confidence interval.
- Keep observed employment, projections and survey sentiment separate. The World Economic Forum comparison on the national employment page shows separate editions of global employer forecasts, not an AI-only or U.S. measure.

### Evidence Tiers
- Tier 1 (Verified Research): Peer-reviewed studies (RCTs, journal articles, NBER working papers), government statistical data (BLS, Census, OECD), and SEC filings.
- Tier 2 (Institutional Analysis): Think tanks (Brookings, McKinsey), international organizations (IMF, ILO, World Bank), working papers (arXiv, SSRN, IZA), industry research, and job posting data.
- Tier 3 (Journalism): Major outlets (WSJ, FT, Fortune, CNBC). Cited when they report original data or on-the-record disclosures.
- Tier 4 (Social & Informal): Twitter/X threads, Substack, blogs. Used sparingly for ground-level signals. Lowest weight.

### Research Pipeline
An automated pipeline queries 11 sources weekly (Semantic Scholar, OpenAlex, arXiv, Scopus, NBER, Brookings, IMF, IZA, CORE, SEC EDGAR, Adzuna Jobs), deduplicates results, links papers to predictions via keyword matching, and ranks them by a composite score (evidence tier, relevance, citation velocity, tracked author).

### Tracked Researchers (18)
Erik Brynjolfsson (Stanford), Daron Acemoglu (MIT), David Autor (MIT), Tyna Eloundou (OpenAI), Daniel Rock (Wharton), Shakked Noy (MIT), Whitney Zhang (MIT), R. Maria del Rio-Chanona (UCL/ILO), Andrea Filippetti (CNR Italy), Anna Salomons (Utrecht), Pascual Restrepo (Boston University), Carl Benedikt Frey (Oxford), Michael Osborne (Oxford), Ed Felten (Princeton), Manav Raj (Wharton), Lindsey Raymond (MIT), Bharat Chandar (Stanford), Molly Kinder (Brookings).

### Known Limitations
1. Definitional heterogeneity: Sources within a single prediction may define the metric differently. "Displacement" can mean roles eliminated, tasks automated, or jobs restructured depending on the study.
2. Trend arrows reflect source mix, not real-world change: A downward arrow may mean "newer sources estimate lower" rather than "the real-world metric is declining."
3. Point estimates from wide ranges: The headline number can mask significant disagreement. When the source range is wide (e.g., 0-12%), the range itself is often more informative than the midpoint.
4. Tier fallback: When selected evidence tiers have no matching data, the system shows the all-tier average instead.
5. Coverage gaps: English-language only, relies on keyword matching which can miss or misclassify papers. Citation data lags publication.

### Update Schedule
Research digest runs weekly (Mondays) across all 11 sources. News ticker refreshes hourly. Prediction data updates when new evidence materially changes an estimate.`;

/** J-Curve explainer content */
export const JCURVE_CONTENT = `# The Productivity J-Curve

## The Productivity Paradox
Robert Solow observed in 1987: "You can see the computer age everywhere but in the productivity statistics." This pattern, transformative technology paired with disappointing productivity, has repeated with every general-purpose technology (GPT). Electricity took ~40 years from invention to measurable productivity impact. Computers took ~25 years. AI's timeline is still unfolding.

## The J-Curve Explained
A general-purpose technology (GPT) is a technology so fundamental that it eventually reshapes entire economies, not just one industry. Examples: the steam engine, electricity, the computer, and now AI. The "J-curve" describes the pattern where measured productivity initially dips or stagnates before eventually surging. During the early phase, firms invest heavily in the new technology but haven't yet reorganized work to capture the gains. The investments show up as costs, but the benefits are delayed.

## Why It Happens: The Intangible Investment Gap
When firms adopt a GPT, the actual technology is just the beginning. The real investment is in complementary intangibles: new business processes, worker training, organizational restructuring, new data infrastructure, and management practices. These intangible investments are expensed as current costs rather than capitalized as investments, creating a two-sided measurement error: investment is overstated (appears as waste), and capital accumulation is understated (the new capabilities don't show up on balance sheets).

## Three Waves, One Pattern
Every GPT follows the same arc:
1. Invention & Experimentation: Technology exists but is expensive and unreliable
2. Infrastructure & Standards: Enabling infrastructure is built (power grids, internet backbone, cloud computing)
3. Organizational Adaptation: Firms restructure around the technology
4. Productivity Surge: Measured productivity finally catches up to capability
5. Broad Diffusion: Technology becomes invisible infrastructure

## What This Means for AI Today
We are in the early "investment phase" of AI: heavy spending, modest measured productivity gains. The J-curve framework suggests several things:
- For patience: Current productivity data likely understates AI's true impact
- For caution: The gap between investment and measurable returns is normal and expected
- For measurement: Traditional productivity metrics may miss AI's value for years
- For firms: The biggest gains will come from reorganizing work, not just adding AI to existing processes

Source: Brynjolfsson, Rock & Syverson (2021), "The Productivity J-Curve: How Intangibles Complement General Purpose Technologies"`;

/** History page ("On Tap Intelligence") content */
export const HISTORY_CONTENT = `# On Tap Intelligence: Historical Technology Comparison

## Thesis
AI is doing for cognitive capabilities what electricity did for physical power: making intelligence available "on tap" as a utility rather than a scarce, expensive resource.

## Every GPT Follows the Same Arc
Every general-purpose technology (GPT) follows a 5-phase arc: invention, infrastructure, organizational adaptation, productivity surge, and broad diffusion. The pattern is remarkably consistent: 40-70 years from invention to full economic impact for steam, electricity, and computers.

"This time might be different" counterpoint: AI may compress the timeline because it can improve itself, or extend it because cognitive work restructuring is harder than physical work restructuring. The honest answer is we don't know.

## The On-Tap Intelligence Shift
Prior waves of automation followed a clear pattern: machines replaced routine physical tasks (assembly), then routine cognitive tasks (data entry). Non-routine cognitive work (reasoning, judgment, creativity) was considered the human safe zone. AI breaks this pattern. LLMs can now perform legal analysis ($400/hour tasks at marginal cost), medical reasoning, strategic consulting, and creative work. This is unprecedented: no previous technology could perform non-routine cognitive tasks.

The analogy: Before electrification, factories needed their own power source, whether a steam engine or water wheel. Power was scarce, locationally fixed, and expensive. Electrification made power available on-demand from the grid. AI is doing the same for cognitive capability: making expertise available on-demand, at marginal cost, to anyone with internet access.

## What the Pattern Predicts
History tells us the shape of what's coming, but not the specifics. The consistent pattern:
- Jobs transform more than they disappear
- New categories of work emerge that were unimaginable before
- The transition period creates real hardship
- Institutional responses (education, policy, safety nets) determine who benefits
- The gains are real but take decades to fully materialize

## Occupational Vulnerability Snapshot (based on GPT transition patterns)
Five categories:
1. High displacement risk: Routine cognitive tasks that AI can fully automate
2. Significant restructuring: Roles where AI handles 30-60% of tasks
3. Augmentation: Roles where AI amplifies human capability
4. New creation: Roles that didn't exist before AI
5. Minimal impact: Roles requiring physical presence, dexterity, or deep human connection

## Key Lessons from History
1. Invest in Complements, Not Preservation: The Morrill Acts created land-grant universities for the industrial age. The GI Bill and community colleges for the post-war economy. Today's equivalent: AI literacy programs, retraining infrastructure, new educational pathways.
2. The Distribution Problem is Institutional: Technology creates aggregate wealth but doesn't distribute it fairly by default. Example: 40 years of wage stagnation despite massive productivity gains. Ford's Five Dollar Day showed that distribution choices are as important as technological capability.
3. The Gains Are Real, The Timeline is Not: Every GPT took 40-70 years to fully transform the economy. "Eventually" is not a policy timeline. The transition period creates real hardship that requires immediate institutional response.`;

/** Signals page content */
export const SIGNALS_CONTENT = `# Leading Indicators: Where Is AI Automation Heading?

## What This Page Measures
Think of this page like construction permits for AI automation. Construction permits don't tell you what a neighborhood looks like today; they tell you what it will look like in 2-3 years. Similarly, the signals tracked here (tool downloads, GitHub stars, deployment patterns) are leading indicators of where AI automation is heading before it shows up in labor statistics.

## Theoretical Capability vs. Observed Exposure
There is a significant gap between what LLMs could theoretically automate and what they actually handle in practice. Research (including from Anthropic) shows that theoretical exposure estimates are much higher than real-world deployment. This gap is important context for interpreting displacement predictions.

## The Automation Flow
1. Tool Adoption: Developers download tools (e.g., browser-use, faster-whisper, docling)
2. Task Automation: Tasks get automated, not entire jobs. Example: a paralegal's document review task is automated, but the paralegal role persists in restructured form.
3. Productivity Absorption: Productivity absorbs the impact, until it doesn't. There's a 2-10 year lag between AI capability and labor market impact. During this phase, firms use AI to do more with the same workforce.
4. Firm Response: The task composition determines vulnerability. Jobs with >60% automatable tasks face headcount reduction; jobs with <30% face augmentation.

## Three Firm Response Paths When Workers Get More Productive

### Path 1: Reduce (Same output, fewer workers)
Firms keep output constant and cut headcount. Research: Brynjolfsson, Chandar & Chen (2025) found this pattern in entry-level roles. ADP Research shows declining job postings in AI-exposed categories. Real-world example: IBM back-office restructuring.

### Path 2: Amplify (Same team, more output)
Firms keep headcount constant and increase output. Research: Brynjolfsson, Li & Raymond (2025) found AI-assisted customer service agents handled 13.8% more issues per hour. Example: A 50-person support team handles the volume of a 70-person team.

### Path 3: Expand (New work, new roles, new markets)
Firms use productivity gains to enter new markets or create new services. This is the Jevons Paradox applied to labor: when a resource becomes more efficient, total usage sometimes increases. Historical parallel: ATMs didn't eliminate bank tellers. They made branches cheaper to operate, so banks opened more branches, and teller employment actually rose for 20 years.

## Methodology Notes
- Automation Acceleration Index: Values above 1.0 indicate acceleration. Calculated from tool download growth rates.
- "Surging" definition: 3+ consecutive months of >20% month-over-month growth.
- Community signals include GitHub stars, issues, and StackOverflow questions.
- Important caveats: CI/CD can inflate download numbers; these are relative, not absolute measures; correlation does not imply causation.
- Data sources update monthly.`;

/** Hero stats content */
export const HERO_CONTENT = `# How AI is reshaping the labor market
JobsData.ai follows tasks, hiring, pay and forecasts separately. Some studies find weaker hiring in specific early-career roles; that is not evidence of a nationwide count of jobs lost. Use the detailed chart and cited study for an exact number, definition or vintage. The Task Visualizer compares tasks across occupations; the scorecards offer a quick view of one role.`;

export const ASSESSMENT_CONTENT = `# AI Action Plan Assessment Tool

jobsdata.ai offers a free, personalized AI Action Plan assessment at https://jobsdata.ai/assessment/start

## What It Does
The assessment generates a custom AI action plan for any individual, team, or organization. It analyzes your specific role, industry, current tools, and workflows, then produces a multi-section report covering:

1. **Organization/Role Profile & Quick Wins** — AI readiness score (1-10), industry context, and things you can try this week
2. **Task-by-Task Analysis** — Maps your specific tasks to AI opportunities, with starter prompts you can copy-paste into ChatGPT or Claude to prototype immediately
3. **Tool Recommendations** — Concrete AI tools matched to your use cases, with free options first, getting-started steps, and cost breakdowns
4. **Implementation Roadmap** — Phased plan (immediate / 3-6 months / 6-12 months) with product-agnostic actions
5. **ROI Projections** — Estimated time and cost savings with transparent methodology
6. **Risk Assessment** — AI displacement risk for your role, skill gaps to address, change management guidance
7. **Skills That Grow With AI** — Human capabilities that become MORE valuable as AI handles routine work
8. **Next Steps** — Actionable items you can start in 20-30 minutes

## Who It's For
- Individuals wondering how AI will affect their specific job or career
- Small business owners looking for practical AI adoption guidance
- Team leads evaluating where AI can help their workflows
- Anyone in any industry who wants a personalized, evidence-based AI strategy

## How It Works
Takes about 5 minutes to fill out. You answer questions about your role, industry, current tools, biggest challenges, and goals. You can optionally upload documents (job descriptions, process docs) and provide your website URL for deeper context. The assessment runs through a 4-step AI analysis pipeline and delivers your report in about 3-4 minutes.

## Key Details
- Free to use
- Reports are downloadable as PDF or text
- No file content is stored — documents are processed in-memory only
- Available at: https://jobsdata.ai/assessment/start`;
