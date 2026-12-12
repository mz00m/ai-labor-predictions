import Link from "next/link";
import { TIER_CONFIGS } from "@/lib/evidence-tiers";

/* ─── Table of Contents ────────────────────────────────────────────── */

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "expert-consensus", label: "Why studies disagree" },
  { id: "predictions", label: "Reading the charts" },
  { id: "measured-vs-projected", label: "What the evidence measures" },
  { id: "evidence-tiers", label: "Evidence Tiers" },
  { id: "weighted-average", label: "Legacy weighted estimates" },
  { id: "proxy-metrics", label: "Indirect Measurements" },
  { id: "displacement-risk", label: "5-D Displacement Risk" },
  { id: "signals", label: "Automation Signals" },
  { id: "j-curve", label: "J-Curve Framework" },
  { id: "demand-elasticity", label: "Demand Elasticity" },
  { id: "historical-context", label: "Historical Context" },
  { id: "research-pipeline", label: "Research Pipeline" },
  { id: "limitations", label: "Known Limitations" },
];

/* ─── Shared Components ────────────────────────────────────────────── */

function KeyPoint({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-l-2 border-[var(--publication-rule)] pl-4 mb-5">
      <div className="text-md text-[var(--foreground)] leading-relaxed space-y-2">
        {children}
      </div>
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-divider pt-6">
      <h2 id={`${id}-title`} className="font-serif text-3xl sm:text-heading-lg font-bold tracking-tight text-[var(--heading)] mb-3">
        {title}
      </h2>
      {children}
    </section>
  );
}

function DeepDive({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen || undefined} className="group border-b border-divider mb-2">
      <summary className="cursor-pointer py-3 text-base font-semibold text-[var(--foreground)] hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
        {title}
      </summary>
      <div className="pb-4 pl-4 text-base text-[var(--muted)] leading-relaxed space-y-3">
        {children}
      </div>
    </details>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-md text-[var(--muted)] leading-relaxed mb-3">
      {children}
    </p>
  );
}

function Strong({ children }: { children: React.ReactNode }) {
  return (
    <strong className="text-[var(--foreground)] font-semibold">{children}</strong>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="text-sm bg-black/[0.04] px-1.5 py-0.5 rounded font-mono">
      {children}
    </code>
  );
}

function SeeAlso({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-base font-medium text-[var(--accent-text)] hover:underline"
    >
      {label} &rarr;
    </Link>
  );
}

/* ─── Page ─────────────────────────────────────────────────────────── */

export default function MethodologyPage({ sourceCount }: { sourceCount: number }) {
  return (
    <article className="max-w-4xl space-y-9 sm:space-y-12">
      <header className="space-y-3">
        <h1 className="publication-title">How JobsData reads the evidence</h1>
        <p className="publication-deck">
          AI use, exposure, task performance and jobs are different measures. Here’s what each can tell you, and where the evidence stops.
        </p>
      </header>

      <nav aria-label="Start with a question" className="grid gap-3 border-y border-divider py-4 sm:grid-cols-2">
        <SeeAlso href="#measured-vs-projected" label="What has actually been measured?" />
        <SeeAlso href="#weighted-average" label="How were older numbers calculated?" />
        <SeeAlso href="#displacement-risk" label="What does an occupation score mean?" />
        <SeeAlso href="/data-sources" label="Which data feeds are current?" />
      </nav>

      <details className="border-b border-divider pb-3">
        <summary className="cursor-pointer text-base font-semibold text-[var(--foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">All methodology topics</summary>
        <ul className="mt-3 grid list-none gap-x-5 gap-y-2 text-base sm:grid-cols-2">
          {TOC.map(({ id, label }) => (
            <li key={id}><a className="text-[var(--accent-text)] underline underline-offset-4" href={`#${id}`}>{label}</a></li>
          ))}
        </ul>
      </details>

      {/* ════════════════════════════════════════════════════════════════
          01. OVERVIEW
      ════════════════════════════════════════════════════════════════ */}
      <Section id="overview" title="What JobsData does">
        <P>
          JobsData is an evidence library and a set of interactive research tools. It is not a systematic
          meta-analysis, a representative survey of experts, or one forecast of the labor market.
          The <Link className="text-[var(--accent-text)] underline" href="/research">library</Link> indexes {sourceCount} sources;
          not every source belongs on a chart.
        </P>
        <ul className="list-disc space-y-2 pl-5 text-md text-[var(--muted)]">
          <li><Strong>Research charts:</Strong> Show survey readings, individual studies, or scenarios with their definitions and source links.</li>
          <li><Strong>Occupation tools:</Strong> Combine published inputs with assumptions to compare tasks and pressures on different occupations.</li>
          <li><Strong>Automation signals:</Strong> Tracked package downloads indicate tool activity. They do not count deployments, users or jobs affected.</li>
        </ul>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          01a. WHAT EXPERTS AGREE & DISAGREE ABOUT
      ════════════════════════════════════════════════════════════════ */}
      <Section id="expert-consensus" title="Why researchers reach different conclusions">
        <P>
          An experiment can show that people complete a particular task faster using AI. It does not say
          whether firms will produce more, reduce hiring, reorganize jobs or pay workers differently.
          Those outcomes depend on what firms do with the time saved and whether demand grows.
        </P>
        <P>
          Studies can also give apparently different answers because one counts vacancies, one
          follows existing workers, and another models a future economy. Read their outcomes, dates,
          populations and assumptions before deciding whether there is a disagreement at all.
        </P>
        <SeeAlso href="/productivity" label="Explore three ways productivity can affect jobs" />
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          02. PREDICTION GRAPHS
      ════════════════════════════════════════════════════════════════ */}
      <Section id="predictions" title="How to read a research chart">
        <ol className="list-decimal space-y-2 pl-5 text-md text-[var(--muted)]">
          <li><Strong>Start with the measure and denominator.</Strong> Does this count tasks, postings, pay, payroll jobs or people?</li>
          <li><Strong>Check what a point means.</Strong> A line may connect repeated readings from one series. In a study archive, dots are separate estimates and dates may be publication dates, not the dates a change happened.</li>
          <li><Strong>Open the source.</Strong> Look for the population, baseline, observation period and whether the comparison can identify a cause.</li>
          <li><Strong>Read the uncertainty label.</Strong> A study-reported confidence interval, a range across studies and a model sensitivity range are not interchangeable.</li>
        </ol>
        <div className="mt-4"><SeeAlso href="/predictions" label="Browse the research charts" /></div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          02a. MEASURED VS. PROJECTED
      ════════════════════════════════════════════════════════════════ */}
      <Section id="measured-vs-projected" title="What each kind of evidence can tell you">
        <dl className="divide-y divide-[var(--publication-rule)] border-y border-divider">
          {[
            ["Potential exposure", "Could AI assist with or perform some of these tasks? This says nothing about whether employers use it."],
            ["Use or adoption", "Who reports using AI, or whose use a dataset captures? This does not show hours saved or work eliminated."],
            ["Task productivity", "Did a specific task take less time or yield better work in a study? It is not an economy-wide productivity estimate."],
            ["Hiring and postings", "Are there fewer advertised openings or hires? This does not count layoffs or net employment."],
            ["Observed employment or pay", "What changed for this group? Comparison with a baseline helps, but differences do not establish causation without a credible study design."],
            ["Forecast or scenario", "What might happen under stated assumptions? It is not a measurement, and a scenario need not have a probability."],
          ].map(([type, guidance]) => (
            <div key={type} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4">
              <dt className="font-semibold text-[var(--heading)]">{type}</dt>
              <dd className="text-md leading-relaxed text-[var(--muted)]">{guidance}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 space-y-2">
          <P>
            <Strong>U.S. jobs:</Strong> National household data do not yet establish a broad change tied to AI.
            A relative shortfall for younger workers in selected occupations is not the fraction of U.S. jobs lost.
          </P>
          <SeeAlso href="/predictions/overall-us-displacement" label="Read the national and early-career evidence separately" />
          <P>
            <Strong>Pay:</Strong> Broad wage trends, posted salaries and modeled wage changes answer different
            questions. They do not add up to one national AI effect on typical pay.
          </P>
          <SeeAlso href="/predictions/median-wage-impact" label="See what is known about wages" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          03. EVIDENCE TIERS
      ════════════════════════════════════════════════════════════════ */}
      <Section id="evidence-tiers" title="What evidence tiers mean">
        <P>
          Tiers describe the type and provenance of a source. A high tier does not make a small sample
          representative, a company statement independent, or a correlation causal.
        </P>
        <dl className="divide-y divide-[var(--publication-rule)] border-y border-divider">
          {TIER_CONFIGS.map(({ tier, label, color }, i) => (
            <div key={tier} className="grid gap-1 py-3 sm:grid-cols-[15rem_1fr] sm:gap-4">
              <dt className="flex items-start gap-2 font-semibold text-[var(--heading)]"><span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />{tier}. {label}</dt>
              <dd className="text-md text-[var(--muted)]">{[
                "Empirical research, official statistics and recorded disclosures. A filing can verify that a company made a claim, not that AI caused the outcome.",
                "Institutional reports, model-based forecasts, industry research and many working papers. Publication in a working-paper series is not itself peer review.",
                "Reporting and expert commentary; useful for finding underlying research or documented cases.",
                "Anecdotal or informal observations; generally leads to investigate, not a basis for a national conclusion.",
              ][i]}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4"><P>On charts that offer an evidence filter, the filter changes which points appear; it does not upgrade the design of any study.</P></div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          04. WEIGHTED AVERAGE
      ════════════════════════════════════════════════════════════════ */}
      <Section id="weighted-average" title="How legacy weighted estimates work">
        <P>
          Some chart summaries and machine-readable records still use a weighted estimate.
          The national employment, early-career and typical-pay detail pages do not present a blended
          headline. Repeated survey series use the latest eligible reading rather than averaging past survey windows.
        </P>
        <KeyPoint>
          <p>A weighted average is a summary of selected source values, not a probability, confidence interval, official estimate or causal effect. Weighting cannot make incompatible outcomes comparable.</p>
        </KeyPoint>
        <DeepDive title="Formula and implementation details">
          <p><Code>weight = tier × recency × sample size × proxy discount</Code></p>
          <p><Code>estimate = Σ(value × weight) / Σ(weight)</Code>, rounded to one decimal place.</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Tier multipliers are 4, 2, 1 and 0.5.</li>
            <li>Recency is relative to the earliest and latest eligible dates: 1.0 to 1.5, or 1.0 when the dates are all the same.</li>
            <li>With sample-size metadata, the log-scaled multiplier ranges from 1.0 at 100 or below to 2.0 at 100,000 or above. Unknown sample sizes are neutral (1.0). This is not inverse-variance weighting.</li>
            <li>Flagged proxy points receive a 0.5 multiplier. That does not guarantee that direct measurements outweigh proxies in the total.</li>
            <li>When no points match selected tiers, the legacy summary can fall back to all tiers. This is a fallback for the summary, not additional plotted observations.</li>
          </ul>
          <p>The trend indicator, where present, compares eligible endpoints. It is not a test of significance and can reflect changes in source composition rather than the economy.</p>
        </DeepDive>
        <SeeAlso href="/api/v1" label="Inspect the public data API" />
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          05. PROXY METRICS
      ════════════════════════════════════════════════════════════════ */}
      <Section id="proxy-metrics" title="When a source is only an indirect measure">
        <P>
          Job postings are not jobs. A posting can be duplicated, withdrawn or never filled.
          Likewise, automatable tasks are not people made redundant, and worker productivity is not pay.
          Keep those measures in their own units when reading and comparing studies.
        </P>
        <DeepDive title="How to identify a converted point in older data">
          <p>
            Some older records translate an indirect reading using a fixed conversion assumption.
            Look for the proxy label on the chart or the <Code>isProxy</Code> flag in
            the public API. The source dataset’s <Code>proxyContext</Code>, where available, gives
            the original unit and conversion assumptions. The converted value is not an observed
            outcome. A range generated by varying the conversion factor is a sensitivity range,
            not a study-reported confidence interval.
          </p>
          <p>
            Even with a 0.5 weight, changes to the proxy assumption can move a weighted estimate.
            Prefer the original measurement and use the publication link to verify what the researchers counted.
          </p>
        </DeepDive>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          06. 5-DIMENSIONAL DISPLACEMENT RISK
      ════════════════════════════════════════════════════════════════ */}
      <Section id="displacement-risk" title="5-Dimensional Displacement Risk">
        <KeyPoint>
          <p>
            The map and job profiles use one score out of 100. Technical
            exposure (30%) and adoption speed (20%) increase the score.
            Worker adaptability (15%), demand response (15%) and AI
            complementarity (20%) reduce it. We chose these weights.
            A score of 70 doesn’t imply a 70% chance of losing a job.
          </p>
        </KeyPoint>

        <P>
          Most AI-labor analyses stop at &ldquo;exposure&rdquo; &mdash; what
          share of tasks can AI do? That&rsquo;s necessary but insufficient.
          An occupation can be highly exposed to AI and still see employment{" "}
          <em>growth</em> if demand is elastic, workers can adapt, and AI is
          deployed as a complement rather than a substitute. The 5-dimensional
          framework captures all five factors.
        </P>

        <DeepDive title="Why scores can differ across tools">
          <p>The occupation-group explorer scores 22 broad groups. The <a className="underline" href="/map#methodology">map and individual job pages</a> score titles where O*NET activity data cover at least half of the jobs in that profile. Both use the same five-part formula, but they don’t use identical inputs.</p>
          <p>For example, the group model uses industry adoption multipliers and group-level adaptive-capacity estimates. The detailed model instead uses task-mix assumptions for adoption speed and a pay-and-education proxy for adaptability. Some detailed inputs are rules of thumb, not local observations or personal characteristics.</p>
          <p>Use the score to compare assumptions and investigate the underlying tasks, not to decide what will happen to a particular worker or place.</p>
        </DeepDive>

        <DeepDive title="Dimension 1: Technical AI Exposure (30%)">
          <p className="mb-2">
            <Strong>Question:</Strong> How many of this occupation&rsquo;s tasks
            can current or near-term AI actually perform?
          </p>
          <p className="mb-2">
            <Strong>Method:</Strong> Gemini ratings from Andrej Karpathy’s Jobs dataset for the detailed model,
            compared with published academic exposure indices. Agreement with another
            exposure measure does not validate a prediction of job loss.
          </p>
          <p className="mb-2">
            <Strong>Sources:</Strong> Eloundou et al. (2023); Felten, Raj &amp;
            Seamans (2023); Yale Budget Lab (2026); Acemoglu (2024);{" "}
            <a
              href="https://www.bls.gov/emp/publications/ai-exposure-categories.htm"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--border)] underline-offset-2 hover:decoration-[var(--foreground)]"
            >
              BLS AI exposure categories (2026)
            </a>
            .
          </p>
          <p className="mb-2">
            <Strong>Federal cross-check:</Strong> In August 2026 the BLS
            Employment Projections program published its first official
            occupational AI exposure classification, sorting 831 occupations
            into four relative categories by combining five external measures
            &mdash; three theoretical (Felten/Raj/Seamans, Eloundou et al.,
            Eisfeldt et al.) and two built on observed AI usage (Anthropic&rsquo;s
            Claude data, Microsoft&rsquo;s Copilot data). Some job profiles combine several BLS occupations. We assign a federal category only if all linked occupations agree. This covers 291 of 341 civilian profiles.
            The average Gemini exposure ratings out of ten rise with the BLS category, from <Strong>2.49</Strong> for low to <Strong>3.53</Strong> for moderate, <Strong>5.87</Strong> for high and <Strong>7.61</Strong> for very high.
          </p>
          <p className="mb-2">
            Where we disagree, the pattern is informative rather than random.
            We score physical therapists, occupational therapists and flight
            attendants well below BLS &mdash; all in-person occupations, and
            BLS states plainly that its inputs &ldquo;do not consider
            bottlenecks, complementarities, or other non-independent features of
            occupations.&rdquo; That is precisely the gap the remaining four
            dimensions below exist to close. Two further limits on the federal
            measure: it is a <em>relative</em> ranking with no economy-wide
            share, and its theoretical inputs are pinned to AI capabilities
            available no later than mid-2023.
          </p>
          <p>
            <Strong>Key insight:</Strong> Acemoglu&rsquo;s bounding argument
            shows that ~20% of tasks are AI-exposed, ~23% can be profitably
            automated, with ~27% cost savings per task &mdash; yielding only
            0.53&ndash;0.66% TFP gain over a decade. Exposure alone dramatically
            overstates likely displacement.
          </p>
        </DeepDive>

        <DeepDive title="Dimension 2: Institutional Adoption Speed (20%)">
          <p className="mb-2">
            <Strong>Question:</Strong> How quickly will firms in this sector
            actually deploy AI?
          </p>
          <p className="mb-2">
            <Strong>Method:</Strong> Industry speed multipliers based on
            regulatory burden, digital maturity, competitive pressure, union
            density, and organizational complexity. Range: 0.6&times; (tech,
            fastest) to 1.4&times; (healthcare, slowest).
          </p>
          <p className="mb-2">
            <Strong>Sources:</Strong> Griliches (1957) on technology diffusion
            S-curves; Comin &amp; Hobijn (2010) on institutional adoption lags;
            Acemoglu &amp; Restrepo (2020) showing automotive adopted robots
            8&ndash;10&times; faster than food processing; Hunt, Cockburn &amp;
            Bessen (2024) on geographic variation in AI adoption.
          </p>
          <p>
            <Strong>Key insight:</Strong> A technology can be economically viable
            for years before organizations deploy it. The gap between
            &ldquo;can&rdquo; and &ldquo;will&rdquo; is where most
            single-dimension analyses go wrong.
          </p>
        </DeepDive>

        <DeepDive title="Dimension 3: Worker Adaptability (15%)">
          <p className="mb-2">
            <Strong>Question:</Strong> When displacement occurs, how well can
            workers transition to new roles?
          </p>
          <p className="mb-2">
            <Strong>Method:</Strong> Composite of four sub-components from
            Manning &amp; Aguirre (NBER w34705, 2026): net liquid wealth
            (financial buffer from SIPP), skill transferability (O*NET task
            overlap), geographic job density (Lightcast), and age demographics
            (fraction 55+).
          </p>
          <p className="mb-2">
            <Strong>Range:</Strong> Professional workers score 0.734; admin
            support scores 0.360.
          </p>
          <p>
            <Strong>Key insight:</Strong> Autor, Dorn, Hanson &amp; Song (2014)
            showed that during the China trade shock, geographic concentration of
            affected industries predicted worse outcomes. Workers competing for
            the same alternative jobs all at once compounds the pain. The
            adaptability dimension captures this structural vulnerability.
          </p>
        </DeepDive>

        <DeepDive title="Dimension 4: Demand Elasticity (15%)">
          <p className="mb-2">
            <Strong>Question:</Strong> When AI makes this work cheaper, does
            demand expand enough to offset job losses?
          </p>
          <p className="mb-2">
            <Strong>Method:</Strong> Qualitative classification
            (high/moderate/low) informed by Bessen (2019) and historical
            precedent. High elasticity = score 8, moderate = 5, low = 2.
          </p>
          <p className="mb-2">
            <Strong>Sources:</Strong> Bessen (2019) analyzed 150 years of Census
            data; Autor &amp; Salomons (2018) on within-industry expansion;
            Alcott (2005) on formal conditions for Jevons Paradox.
          </p>
          <p>
            <Strong>Key insight:</Strong> ATMs reduced the cost of operating a
            bank branch, so banks opened more branches, and teller employment
            grew for 30 years. Occupations with elastic demand (many unserved
            customers at current price) may see employment <em>growth</em> from
            AI, not decline. See{" "}
            <a href="#demand-elasticity" className="text-[var(--accent-text)] hover:underline">
              Demand Elasticity
            </a>{" "}below.
          </p>
        </DeepDive>

        <DeepDive title="Dimension 5: AI Complementarity (20%)">
          <p className="mb-2">
            <Strong>Question:</Strong> Does AI primarily replace workers or make
            them more productive?
          </p>
          <p className="mb-2">
            <Strong>Method (with CFO data):</Strong> Baslandze et al. (2026)
            surveyed ~750 CFOs on replacement vs. enhancement intent by
            occupation group. Office/admin is the only group where replacement
            dominates (NEI = 2.03). Management (0.14) and engineering (0.10) are
            strongly enhancement-dominant.
          </p>
          <p className="mb-2">
            <Strong>Method (without CFO data):</Strong> Estimated from task
            composition. High physical/interpersonal tasks = more complementary.
            High information-processing = more substitutable.
          </p>
          <p className="mb-3">
            <Strong>Dimensionality adjustment:</Strong> Based on Gans &amp;
            Goldfarb (2024) O-Ring Automation. Jobs with many distinct task
            clusters (&ge;5) get a complementarity bonus (+1.0) because
            automating some tasks lets workers focus on the rest (the
            &ldquo;focus effect&rdquo;). Jobs with few clusters (&le;3) get a
            penalty (&minus;1.5) because firms have stronger incentive to fully
            automate. With CFO data, the adjustment is milder (&plusmn;0.5).
          </p>
          <p>
            <Strong>Key insight:</Strong> Brynjolfsson, Li &amp; Raymond (2025)
            studied 5,172 customer support agents and found 15% average
            productivity increase from AI assistance, with gains from
            augmentation (not replacement). The deployment choice &mdash;
            substitute or complement &mdash; is a management decision, not a
            technical inevitability.
          </p>
        </DeepDive>

        <DeepDive title="Composite score calculation">
          <p className="mb-3">
            Pressure = weighted average of Exposure (30%) and Speed (20%),
            normalized to 0&ndash;10.
          </p>
          <p className="mb-3">
            Offsets = weighted average of Adaptability (15%), Elasticity
            (15%), and Complementarity (20%), normalized to 0&ndash;10.
          </p>
          <p className="mb-3">
            <Code>
              Net Risk = (Pressure &minus; Offsets + 10) / 2
            </Code>
            , clamped to 0&ndash;10.
          </p>
          <p>
            Equal pressure and offsets give a midpoint score of 5.0 on the model&rsquo;s 0–10 scale, whatever the common level is.
          </p>
        </DeepDive>

        <div className="mt-4 grid gap-2">
          <SeeAlso href="/occupation-exposure" label="Explore occupation risk scores in the interactive tool" />
          <SeeAlso href="/task-visualizer" label="Explore tasks within an occupation" />
          <SeeAlso href="/assessment/methodology" label="See what the career assessment measures" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          07. AUTOMATION SIGNALS
      ════════════════════════════════════════════════════════════════ */}
      <Section id="signals" title="Automation Signals">
        <KeyPoint>
          <p>
            We track Python and JavaScript package downloads as a signal of tool activity.
            Downloads are not distinct users, deployments, automated tasks, or jobs affected.
          </p>
        </KeyPoint>

        <DeepDive title="The construction permits analogy" defaultOpen>
          <p>Downloads can signal interest before a deployment, but many are automated builds or dependencies. Unlike permits, downloads do not record a plan to deploy.</p>
        </DeepDive>

        <DeepDive title="Automation Acceleration Index (AAI)">
          <p className="mb-3">
            The AAI compares how fast industry-specific automation tools are
            growing versus general AI infrastructure (like the OpenAI or
            Anthropic SDKs). It divides mean package download growth in one cohort
            by mean growth in the other, counting each package once and comparing
            eligible adjacent months. The ratio uses a floor at low or declining
            infrastructure growth and is capped at ±10. When the denominator is
            near zero this ratio can look large even if tool growth is small; check
            both underlying rates. It does not measure automation in workplaces.
          </p>
        </DeepDive>

        <DeepDive title="Surge detection">
          <p>
            This download flag looks for at least three consecutive months above 20% growth
            in the retained series, or a latest three-month average at least twice the prior
            three-month average when the prior average exceeded 1%. It does not establish
            that adoption is still accelerating or tell us how many people use the tool.
          </p>
        </DeepDive>

        <DeepDive title="Community signals">
          <p>
            GitHub stars and issues, plus StackOverflow question volume, provide
            supplementary context. Stars indicate developer interest, issues
            reflect active development, and SO questions show how many people
            are trying to use a tool. These are displayed on each tool but are
            not factored into the AAI calculation.
          </p>
        </DeepDive>

        <DeepDive title="Important caveats">
          <p>
            Package downloads do not equal production use. CI/CD pipelines,
            Docker builds, and dependency resolution inflate counts. New tools
            with small user bases can show extreme growth percentages. Correlation
            is not causation &mdash; rising tool adoption indicates where
            investment and capability are concentrating, not that displacement
            is occurring.
          </p>
        </DeepDive>

        <div className="mt-3 text-xs text-[var(--muted)]">
          <Strong>Data sources:</Strong>{" "}
          <a href="https://pypistats.org" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">pypistats.org</a>,{" "}
          <a href="https://www.npmjs.com" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">npm</a>,{" "}
          <a href="https://www.bls.gov/ces/" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">BLS CES</a>,{" "}
          <a href="https://docs.github.com/en/rest" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">GitHub API</a>,{" "}
          <a href="https://api.stackexchange.com/" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">Stack Exchange API</a>. Refresh checks are scheduled weekly; the underlying series can publish on different schedules.
        </div>

        <div className="mt-3">
          <SeeAlso href="/signals" label="See Signals and its last available data" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          08. J-CURVE FRAMEWORK
      ════════════════════════════════════════════════════════════════ */}
      <Section id="j-curve" title="J-Curve Framework">
        <KeyPoint>
          <p>
            Measured productivity lags real AI impact because the enormous
            complementary investments required (reorganization, retraining,
            workflow redesign) are expensed, not capitalized. This creates a
            J-shaped curve: productivity looks <em>worse</em> before it looks
            better. Electricity took ~40 years. Computers took ~25.
          </p>
        </KeyPoint>

        <P>
          The J-Curve framework from Brynjolfsson, Rock &amp; Syverson (2021,{" "}
          <em>AEJ: Macroeconomics</em>) explains why AI&rsquo;s productivity
          impact hasn&rsquo;t shown up in the macro data yet. General-purpose
          technologies require massive complementary investments that national
          accounts treat as expenses, not capital.
        </P>

        <DeepDive title="The two-sided measurement error">
          <p className="mb-3">
            <Strong>Early phase:</Strong> Resources diverted to intangible
            investment (reorganization, retraining) reduce measured output while
            building unmeasured capital. Productivity appears to stall or decline.
          </p>
          <p>
            <Strong>Later phase:</Strong> Accumulated intangibles produce output
            but aren&rsquo;t counted as capital input. Measured productivity
            surges, overstating the true instantaneous gain.
          </p>
        </DeepDive>

        <DeepDive title="Historical precedent">
          <ul className="list-disc ml-4 space-y-2">
            <li>
              <Strong>Electricity:</Strong> ~40 years from introduction (1880s)
              to the productivity surge in manufacturing (1920s). Required
              complete factory redesign from shaft-driven to unit-drive layouts.
            </li>
            <li>
              <Strong>Computers:</Strong> ~25 years from mainframe adoption
              (1970s) to the productivity boom (mid-1990s). Required business
              process reengineering and a generation of computer-literate workers.
            </li>
            <li>
              <Strong>AI:</Strong> The question in 2026. Software may compress
              the timeline (it replicates faster than physical infrastructure),
              but organizational change still requires human-speed adaptation.
            </li>
          </ul>
        </DeepDive>

        <div className="mt-2">
          <SeeAlso href="/j-curve" label="Read the full J-Curve explainer" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          09. DEMAND ELASTICITY
      ════════════════════════════════════════════════════════════════ */}
      <Section id="demand-elasticity" title="Demand Elasticity & the Jevons Paradox">
        <KeyPoint>
          <p>
            When AI makes work cheaper, total demand for that work often
            expands. ATMs made branches cheaper to run, so banks opened more
            branches. Teller employment <em>grew</em> for 30 years. Occupations
            with elastic demand may see more hiring from AI, not less.
          </p>
        </KeyPoint>

        <P>
          The Jevons Paradox, first observed in 1865 with coal, applies
          directly to AI-labor economics: when efficiency makes a product or
          service cheaper, consumption often increases enough to offset the
          efficiency gain.
        </P>

        <DeepDive title="When does the paradox hold?">
          <p className="mb-3">
            Alcott (2005) formalized the conditions: the paradox holds when
            demand is elastic &mdash; there are many potential customers priced
            out at the current cost. It fails when demand is inelastic &mdash;
            everyone who wants the service already has it.
          </p>
          <p>
            This is why office administration (internal cost center, no
            external demand to expand) differs from creative services (vast
            unserved market of people and businesses who can&rsquo;t currently
            afford design, video, or copywriting).
          </p>
        </DeepDive>

        <DeepDive title="Key evidence">
          <ul className="list-disc ml-4 space-y-2">
            <li>
              <Strong>Bessen (2019):</Strong> 150 years of Census data showing
              automation led to employment <em>growth</em> in occupations with
              elastic demand.
            </li>
            <li>
              <Strong>Autor &amp; Salomons (2018):</Strong> Within-industry
              productivity growth from automation almost always increased
              employment in that industry (the demand elasticity mechanism).
            </li>
            <li>
              <Strong>Acemoglu &amp; Restrepo (2019):</Strong> The
              displacement/reinstatement framework: technology displaces labor
              from existing tasks but creates new tasks where labor has
              comparative advantage. Reinstatement has historically dominated.
            </li>
            <li>
              <Strong>Autor et al. (2022):</Strong> 60% of 2018 employment was
              in job titles that didn&rsquo;t exist in 1940, most created by
              prior waves of automation expanding demand.
            </li>
          </ul>
        </DeepDive>

        <div className="mt-2">
          <SeeAlso href="/demand-elasticity" label="Read the full demand elasticity explainer" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          10. HISTORICAL CONTEXT
      ════════════════════════════════════════════════════════════════ */}
      <Section id="historical-context" title="Historical Context: GPT Cycles">
        <KeyPoint>
          <p>
            AI follows the same arc as every prior general-purpose technology:
            emergence, diffusion, displacement, reorganization, new equilibrium.
            Each GPT has taken 25&ndash;40 years from emergence to productivity
            surge. The diffusion timeline may be compressing because software
            replicates faster than physical infrastructure.
          </p>
        </KeyPoint>

        <DeepDive title="The five-phase arc" defaultOpen>
          <ol className="list-decimal ml-4 space-y-2">
            <li>
              <Strong>Emergence</Strong> &mdash; New technology introduced, narrow
              applications. (AI: 2012&ndash;2022)
            </li>
            <li>
              <Strong>Diffusion</Strong> &mdash; Rapid adoption, experimentation
              across sectors. (AI: 2023&ndash;present)
            </li>
            <li>
              <Strong>Displacement</Strong> &mdash; Old occupations and skills
              lose value. (AI: emerging, uneven)
            </li>
            <li>
              <Strong>Reorganization</Strong> &mdash; Firms restructure
              workflows, new job categories emerge.
            </li>
            <li>
              <Strong>New equilibrium</Strong> &mdash; Productivity surges, labor
              reallocation stabilizes.
            </li>
          </ol>
        </DeepDive>

        <DeepDive title="Compression hypothesis">
          <p>
            Each successive GPT has diffused faster than the last (electricity
            ~40 years, computers ~25 years). AI may compress further because
            software replicates at near-zero marginal cost, unlike factories or
            power grids. But organizational change &mdash; rewriting workflows,
            retraining workers, updating regulations &mdash; still happens at
            human speed. The physical deployment constraint is gone; the
            institutional one remains.
          </p>
        </DeepDive>

        <div className="mt-2">
          <SeeAlso href="/history" label="Explore the full historical comparison" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          11. RESEARCH PIPELINE
      ════════════════════════════════════════════════════════════════ */}
      <Section id="research-pipeline" title="How sources reach the site">
        <ol className="list-decimal space-y-2 pl-5 text-md text-[var(--muted)]">
          <li><Strong>Find.</Strong> The weekly digest workflow searches for candidates. Recurring series are also tracked against their own publishers’ release calendars.</li>
          <li><Strong>Check.</Strong> The site’s editorial review compares a claim to its original source, checks the date, sample and unit, and decides whether it belongs on a chart or only in the library.</li>
          <li><Strong>Publish.</Strong> The scheduled digest stages candidates and opens a draft change; a manual workflow can apply staged data to that change. A candidate or a scheduled run is not proof an update has reached the public site.</li>
        </ol>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <SeeAlso href="/data-sources" label="Check each recurring source’s cadence and latest ingestion" />
          <SeeAlso href="/research" label="Search published sources" />
          <SeeAlso href="/suggest" label="Suggest a missing source or correction" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          12. KNOWN LIMITATIONS
      ════════════════════════════════════════════════════════════════ */}
      <Section id="limitations" title="Known Limitations">
        <KeyPoint>
          <p>
            This is a map of published research, not an oracle. The weighted
            average masks disagreement. The 5-dimensional weights are
            author-chosen, not econometrically estimated. Coverage is
            English-language only. These limitations are features of
            transparency, not bugs to be hidden.
          </p>
        </KeyPoint>

        <div className="space-y-4">
          <div>
            <P>
              <Strong>Definitional heterogeneity.</Strong>{" "}
              Sources within a single prediction may define the metric
              differently. &ldquo;Displacement&rdquo; can mean roles eliminated,
              tasks automated, or jobs restructured depending on the study. The
              weighted average treats these as equivalent, which may overstate or
              understate the true range.
            </P>
          </div>

          <div>
            <P>
              <Strong>Mixing evidence types in a single average.</Strong>{" "}
              Several displacement graphs blend observed employment changes,
              job-posting proxies, and modeled forward projections into one
              weighted number. Proxy points are downweighted by 0.5&times; and
              projections are flagged in the underlying data, but the legacy
              average can still combine fundamentally different kinds of evidence in legacy
              summaries. The national jobs and typical-pay pages do not lead with those blends.
              Read the source mix on each prediction page; a graph dominated by
              postings proxies tells a different story than one dominated by
              direct employment counts, even when the headline is the same.
            </P>
          </div>

          <div>
            <P>
              <Strong>Single-company press-release outliers.</Strong>{" "}
              A small number of data points come from individual companies
              self-reporting AI deployment outcomes (e.g., Klarna&rsquo;s
              two-thirds-of-customer-service-chats figure). These are
              not independently verified, may be marketing-shaped, and reflect
              one company&rsquo;s deployment &mdash; not a sector-wide rate.
              Some companies later reverse the AI-driven workforce decisions
              they earlier announced; that reversal is rarely reflected in the
              same data point. Treat company press-release values as one
              point in a wider distribution, not as the central estimate.
            </P>
          </div>

          <div>
            <P>
              <Strong>Productivity gains aren&rsquo;t the same as worker gains.</Strong>{" "}
              Acemoglu, Autor, and Johnson (Brookings Hamilton Project,{" "}
              <a
                href="https://www.brookings.edu/wp-content/uploads/2026/02/20260223_THP_ProWorkerAI_Paper.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] hover:underline"
              >
                Feb 2026
              </a>
              ) argue that AI breaks into five categories &mdash; labor-augmenting,
              capital-augmenting, automating, expertise-leveling, and new
              task-creating &mdash; and that only new task-creating AI is
              unambiguously pro-worker. The other four can raise firm productivity
              while reducing the scarcity value of human expertise. Our
              displacement, wage, and exposure scores measure outcomes, not which
              category an AI deployment falls into. A graph showing strong
              productivity adoption with flat or declining wage gains for the same
              workers is consistent with the automation or expertise-leveling
              modes the authors warn about.
            </P>
          </div>

          <div>
            <P>
              <Strong>Static task bundles undercount AI&rsquo;s wage effects.</Strong>{" "}
              Most sources estimate AI&rsquo;s wage impact by holding fixed the
              pre-AI bundle of tasks assigned to a worker. When automation
              unbundles a job, firms recombine surviving activities into new
              roles &mdash; a dynamic that headline displacement and wage
              statistics systematically miss. Gans (NBER w35211,{" "}
              <a
                href="https://www.nber.org/papers/w35211"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] hover:underline"
              >
                2026
              </a>
              ) argues this measurement bias likely causes occupation-level
              exposure scores to undercount the true scale of labor market
              transformation. Treat every wage and displacement estimate on this
              site as a lower bound on the structural change underway.
            </P>
          </div>

          <div>
            <P>
              <Strong>Exposure-based effects may measure anticipation, not deployment.</Strong>{" "}
              Most of the observed employment effects on this site &mdash; including the
              early-career decline, our single most load-bearing measured number &mdash;
              come from sorting occupations by AI <em>exposure</em> and comparing
              employment across that gradient. Exposure describes what AI could
              plausibly do, not what any employer has actually deployed. Revelio Labs (
              <a
                href="https://www.reveliolabs.com/news/ai-and-work/introduction-the-revelio-ai-labor-market-tracker"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] hover:underline"
              >
                July 2026
              </a>
              ) measures adoption separately, inferring it from whether a firm advertises
              roles that integrate AI into its operations (an approach from Hosseini
              Maasoum and Lichtinger,{" "}
              <a
                href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5050752"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] hover:underline"
              >
                2025
              </a>
              ), and finds only about 5.9% of eligible hiring firms have adopted &mdash;
              while those that have grow headcount 27% more than those that
              haven&rsquo;t. Realized deployment is therefore too rare, and too
              positively correlated with hiring, to explain most of the exposure
              gradient. The likelier mechanism is employer expectation: firms slow
              hiring in occupations where they anticipate AI becoming capable. This
              matters for interpretation, because anticipation can reverse faster than
              installed capital can, and it is not visible in adoption statistics at all.
            </P>
          </div>

          <div>
            <P>
              <Strong>Professional profile histories get edited after the fact.</Strong>{" "}
              The early-career decline and twelve of our firm-side signals come from
              Revelio Labs, which reconstructs employment histories from public
              professional profiles. Bloom, Moore, Simon and Wilkie-Rogers (
              <a
                href="https://www.nber.org/papers/w35546"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] hover:underline"
              >
                NBER, 2026
              </a>
              ) show those records are not fixed snapshots. Using monthly vintages of
              Revelio data from 2020&ndash;2026, they find that 19.7% of established
              US LinkedIn users retroactively edit the title or description of a job
              they have already left, and that these edits cluster around the time
              workers change employers. AI-related language in them rises sharply
              after 2022. So a historical series can move without any underlying
              employment changing, and exposure measures built on profile text partly
              capture workers relabeling old work in current vocabulary rather than
              the work itself changing.
            </P>
          </div>

          <div>
            <P>
              <Strong>Point estimates from wide ranges.</Strong>{" "}
              The headline number can mask significant disagreement. When the
              source range is wide (e.g., 0&ndash;12%), the range itself is often
              more informative than the midpoint. We show the full range on every
              prediction page.
            </P>
          </div>

          <div>
            <P>
              <Strong>Trend arrows reflect source mix, not reality.</Strong>{" "}
              A downward arrow may mean &ldquo;newer sources estimate
              lower,&rdquo; not that the real-world metric is declining. Adding
              or removing a source can shift the trend.
            </P>
          </div>

          <div>
            <P>
              <Strong>5-dimensional weights are author-chosen.</Strong>{" "}
              The 30/20/15/15/20 weighting is not econometrically estimated.
              Demand elasticity classifications are qualitative. CFO
              complementarity data covers only 8 of 22 occupation groups. The
              framework&rsquo;s value is showing that single-dimension exposure
              scores omit most of what determines actual displacement, not in the
              precise composite number.
            </P>
          </div>

          <div>
            <P>
              <Strong>Within-group variation.</Strong>{" "}
              The occupation framework operates at the SOC major group level (22
              groups), which masks significant variation. &ldquo;Computer and
              mathematical&rdquo; includes both data entry clerks and machine
              learning researchers.
            </P>
          </div>

          <div>
            <P>
              <Strong>Binary replacement risks not captured.</Strong>{" "}
              The task-composition model assumes gradual, task-by-task
              automation. It does not capture cases where a single breakthrough
              automates the dominant task wholesale (e.g., autonomous vehicles
              for trucking). If that capability crosses the threshold, the
              complementarity buffer disappears.
            </P>
          </div>

          <div>
            <P>
              <Strong>Coverage gaps.</Strong>{" "}
              English-language sources only. Keyword matching can miss or
              misclassify papers. Citation data lags publication, so new work may
              be underranked. Signal data (package downloads) is inflated by
              CI/CD pipelines and does not equal production use.
            </P>
          </div>

          <div>
            <P>
              <Strong>Structural tendencies, not individual predictions.</Strong>{" "}
              These scores describe group-level patterns. A person&rsquo;s actual
              risk depends on their specific role, employer, geography, skills,
              and adaptability &mdash; not just their occupation group&rsquo;s
              average.
            </P>
          </div>
        </div>
      </Section>

      {/* ── Suggest a Source + Update Schedule ── */}
      <div className="border-t border-card pt-6 space-y-4">
        <p className="text-base text-[var(--muted)] leading-relaxed">
          <Strong>Know a study we should include?</Strong>{" "}
          <a
            href="/suggest"
            className="underline hover:text-[var(--foreground)] transition-colors"
          >
            Suggest a source
          </a>{" "}
          and we&rsquo;ll review it for inclusion.
        </p>
        <p className="text-base text-[var(--muted)] leading-relaxed">
          <Strong>Update schedule:</Strong> Research digest runs weekly
          (Mondays) across all 11 sources. News ticker refreshes hourly.
          Prediction data updates when new evidence materially changes an
          estimate. Signal data (package downloads) updates monthly.
        </p>
      </div>
    </article>
  );
}
