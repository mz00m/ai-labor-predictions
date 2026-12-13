import Link from "next/link";
import { TIER_CONFIGS } from "@/lib/evidence-tiers";

/* ─── Table of Contents ────────────────────────────────────────────── */

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "expert-consensus", label: "Why studies disagree" },
  { id: "predictions", label: "Reading the charts" },
  { id: "measured-vs-projected", label: "What the charts count" },
  { id: "evidence-tiers", label: "Source types" },
  { id: "weighted-average", label: "Older estimates" },
  { id: "proxy-metrics", label: "Indirect estimates" },
  { id: "displacement-risk", label: "Job scores" },
  { id: "signals", label: "Software downloads" },
  { id: "j-curve", label: "Why gains take time" },
  { id: "demand-elasticity", label: "How prices affect demand" },
  { id: "historical-context", label: "Lessons from history" },
  { id: "research-pipeline", label: "How we add sources" },
  { id: "limitations", label: "What the data can miss" },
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
        <h1 className="publication-title">How to read the numbers</h1>
        <p className="publication-deck">
          AI can help a designer finish a project faster. Whether the studio hires fewer people depends on how much work comes in.
        </p>
      </header>

      <nav aria-label="Start with a question" className="grid gap-3 border-y border-divider py-4 sm:grid-cols-2">
        <SeeAlso href="#measured-vs-projected" label="What do the charts count?" />
        <SeeAlso href="#weighted-average" label="How do averages work?" />
        <SeeAlso href="#displacement-risk" label="What does an occupation score mean?" />
        <SeeAlso href="/data-sources" label="When did the data change?" />
      </nav>

      <details className="border-b border-divider pb-3">
        <summary className="cursor-pointer text-base font-semibold text-[var(--foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">All topics</summary>
        <ul className="mt-3 grid list-none gap-x-5 gap-y-2 text-base sm:grid-cols-2">
          {TOC.map(({ id, label }) => (
            <li key={id}><a className="text-[var(--accent-text)] underline underline-offset-4" href={`#${id}`}>{label}</a></li>
          ))}
        </ul>
      </details>

      {/* ════════════════════════════════════════════════════════════════
          01. OVERVIEW
      ════════════════════════════════════════════════════════════════ */}
      <Section id="overview" title="Where the numbers come from">
        <P>
          Our <Link className="text-[var(--accent-text)] underline" href="/research">library</Link> has {sourceCount} sources. Charts use studies that answer a specific question. Job scores combine research with our own assumptions.
        </P>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          01a. WHAT EXPERTS AGREE & DISAGREE ABOUT
      ════════════════════════════════════════════════════════════════ */}
      <Section id="expert-consensus" title="Why studies disagree">
        <P>
          A company can post fewer openings and still employ the same number of people. The same issue comes up with AI use. A survey of businesses gives a small shop and a large employer one response each. A survey of workers includes more people from large employers.
        </P>
        <div className="flex flex-wrap gap-4"><SeeAlso href="/predictions/ai-adoption-rate" label="Business survey" /><SeeAlso href="/predictions/genai-work-adoption" label="Worker survey" /><SeeAlso href="/productivity" label="How productivity affects jobs" /></div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          02. PREDICTION GRAPHS
      ════════════════════════════════════════════════════════════════ */}
      <Section id="predictions" title="How to read a research chart">
        <ol className="list-decimal space-y-2 pl-5 text-md text-[var(--muted)]">
          <li><Strong>What changed?</Strong> Check who the study covers and what it counts.</li>
          <li><Strong>When?</Strong> A dot can mark the day a study came out, even if the data are older.</li>
          <li><Strong>Compared with what?</Strong> Look for the starting year or comparison group.</li>
          <li><Strong>What does the range show?</Strong> It can reflect uncertainty in one study, differences across studies or changes in assumptions.</li>
        </ol>
        <div className="mt-4"><SeeAlso href="/predictions" label="Browse the research charts" /></div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          02a. MEASURED VS. PROJECTED
      ════════════════════════════════════════════════════════════════ */}
      <Section id="measured-vs-projected" title="What the charts count">
        <dl className="divide-y divide-[var(--publication-rule)] border-y border-divider">
          {[
            ["Exposure", "Which tasks could AI do?"],
            ["Adoption", "Who uses AI at work?"],
            ["Productivity", "How much work can people do in the same time?"],
            ["Job ads and hiring", "How many openings did employers advertise? How many people did they hire?"],
            ["Jobs and pay", "How many people worked, and what did they earn?"],
            ["Forecasts and scenarios", "What could happen if these assumptions hold?"],
          ].map(([type, guidance]) => (
            <div key={type} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4">
              <dt className="font-semibold text-[var(--heading)]">{type}</dt>
              <dd className="text-md leading-relaxed text-[var(--muted)]">{guidance}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap gap-4">
          <SeeAlso href="/predictions/overall-us-displacement" label="U.S. jobs" />
          <SeeAlso href="/predictions/median-wage-impact" label="U.S. pay" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          03. EVIDENCE TIERS
      ════════════════════════════════════════════════════════════════ */}
      <Section id="evidence-tiers" title="What evidence tiers mean">
        <P>
          Tiers group sources by type. A government survey, a working paper and a company filing answer different questions even when we assign them the same tier. Check the sample and method before drawing conclusions.
        </P>
        <dl className="divide-y divide-[var(--publication-rule)] border-y border-divider">
          {TIER_CONFIGS.map(({ tier, label, color }, i) => (
            <div key={tier} className="grid gap-1 py-3 sm:grid-cols-[15rem_1fr] sm:gap-4">
              <dt className="flex items-start gap-2 font-semibold text-[var(--heading)]"><span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />{tier}. {label}</dt>
              <dd className="text-md text-[var(--muted)]">{[
                "Peer-reviewed studies, selected working papers, government statistics and company filings.",
                "Forecasts, industry reports and working papers.",
                "News reports and expert opinions.",
                "Personal stories and informal reports.",
              ][i]}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          04. WEIGHTED AVERAGE
      ════════════════════════════════════════════════════════════════ */}
      <Section id="weighted-average" title="How older averages work">
        <P>
          We show separate findings when studies count different things. A line connects repeated readings of the same measure. Some older summaries in the API weighted studies by date and sample size. Those averages can mix different populations or years. Use the underlying observations to compare like with like.
        </P>
        <DeepDive title="How we weight each study">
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
      <Section id="proxy-metrics" title="Why job ads can mislead">
        <P>
          A company can post the same opening twice or leave it unfilled. Counting ads alone won’t tell you how many people got jobs.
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
      <Section id="displacement-risk" title="What does a job score mean?">
        <KeyPoint>
          <p>A higher score means we expect more pressure on jobs from automation. A score of 70 out of 100 doesn’t mean a 70% chance of losing your job.</p>
        </KeyPoint>
        <P>We chose how much each factor counts. The first two raise the score. The last three lower it.</P>

        <DeepDive title="How much work can AI do? (30%)">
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

        <DeepDive title="How fast can employers start using it? (20%)">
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

        <DeepDive title="How easily can workers change jobs? (15%)">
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

        <DeepDive title="Will lower prices bring in customers? (15%)">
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
              How prices affect demand
            </a>{" "}below.
          </p>
        </DeepDive>

        <DeepDive title="How much does AI help workers do their jobs? (20%)">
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

        <DeepDive title="Why scores can differ across tools">
          <p>The occupation-group explorer scores 22 broad groups. The <a className="underline" href="/map#methodology">map and individual job pages</a> score titles where O*NET activity data cover at least half of the jobs in that profile. Both use the same five-part formula, but they don’t use identical inputs.</p>
          <p>For example, the group model uses industry adoption multipliers and group-level adaptive-capacity estimates. The detailed model instead uses task-mix assumptions for adoption speed and a pay-and-education proxy for adaptability. Some detailed inputs are rules of thumb, not local observations or personal characteristics.</p>
          <p>Use the score to compare assumptions and investigate the underlying tasks, not to decide what will happen to a particular worker or place.</p>
        </DeepDive>

        <DeepDive title="How we calculate the score">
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
          <SeeAlso href="/occupation-exposure" label="Compare job scores" />
          <SeeAlso href="/task-visualizer" label="Find my tasks" />
          <SeeAlso href="/assessment/methodology" label="How the assessment works" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          07. AUTOMATION SIGNALS
      ════════════════════════════════════════════════════════════════ */}
      <Section id="signals" title="Software downloads">
        <KeyPoint>
          <p>
            Downloads of Python and JavaScript tools show interest in AI. One computer can download a tool many times.
          </p>
        </KeyPoint>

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

        <DeepDive title="Why downloads can jump">
          <p>Software often downloads tools automatically. A few extra downloads can make a new tool look popular. The count alone can’t tell us how many companies use it.</p>
        </DeepDive>

        <div className="mt-3 text-xs text-[var(--muted)]">
          <Strong>Data sources:</Strong>{" "}
          <a href="https://pypistats.org" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">pypistats.org</a>,{" "}
          <a href="https://www.npmjs.com" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">npm</a>,{" "}
          <a href="https://www.bls.gov/ces/" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">BLS CES</a>,{" "}
          <a href="https://docs.github.com/en/rest" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">GitHub API</a>,{" "}
          <a href="https://api.stackexchange.com/" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">Stack Exchange API</a>. We check weekly.
        </div>

        <div className="mt-3">
          <SeeAlso href="/signals" label="See the latest figures" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          08. J-CURVE FRAMEWORK
      ════════════════════════════════════════════════════════════════ */}
      <Section id="j-curve" title="Why gains take time">
        <KeyPoint>
          <p>
            Training takes time. A team may get less done while learning a tool and more once it knows how to use it. Economists call this pattern a J-curve.
          </p>
        </KeyPoint>

        <DeepDive title="How economists measure these costs">
          <p>Brynjolfsson, Rock &amp; Syverson (2021, <em>AEJ: Macroeconomics</em>) explain how counting training as an expense can hide its future value.</p>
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

        <DeepDive title="Electricity and computers">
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
          <SeeAlso href="/j-curve" label="See how the J-curve works" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          09. DEMAND ELASTICITY
      ════════════════════════════════════════════════════════════════ */}
      <Section id="demand-elasticity" title="Can lower prices create jobs?">
        <KeyPoint>
          <p>If AI cuts the cost of a design, more businesses may order one. A studio could need more designers even if each project takes less time.</p>
        </KeyPoint>

        <DeepDive title="When does demand grow enough?">
          <p>Economists call the response to price changes demand elasticity. If a service gets cheaper and orders grow enough to outweigh the time saved per order, total hours rise. Alcott (2005) studied this effect, known as the Jevons paradox.</p>
          <p>ATMs made bank branches cheaper to run. Banks opened more branches and teller employment grew for 30 years.</p>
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
          <SeeAlso href="/demand-elasticity" label="Try different prices" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          10. HISTORICAL CONTEXT
      ════════════════════════════════════════════════════════════════ */}
      <Section id="historical-context" title="How fast can work change?">
        <P>
          It took roughly 25 to 40 years for computers and electricity to show large productivity gains. Companies can install software faster than they can rebuild a factory.
        </P>

        <DeepDive title="Five stages of change">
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

        <DeepDive title="What could slow AI down?">
          <p>Employers still need time to train people, change routines and follow new rules.</p>
        </DeepDive>

        <div className="mt-2">
          <SeeAlso href="/history" label="Compare past inventions" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          11. RESEARCH PIPELINE
      ════════════════════════════════════════════════════════════════ */}
      <Section id="research-pipeline" title="How sources reach the site">
        <ol className="list-decimal space-y-2 pl-5 text-md text-[var(--muted)]">
          <li>We search for new research weekly and check publishers’ release dates.</li>
          <li>We check the original study for dates, participants and units.</li>
          <li>We add relevant sources to the library and update the charts they support.</li>
        </ol>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <SeeAlso href="/data-sources" label="Check update dates" />
          <SeeAlso href="/research" label="Search published sources" />
          <SeeAlso href="/suggest" label="Suggest a missing source or correction" />
        </div>
      </Section>

      {/* ════════════════════════════════════════════════════════════════
          12. KNOWN LIMITATIONS
      ════════════════════════════════════════════════════════════════ */}
      <Section id="limitations" title="What the data can miss">
        <KeyPoint>
          <p>A study can miss changes inside a job. Someone may keep the same title and salary while AI takes over part of their work.</p>
        </KeyPoint>

        <DeepDive title="Can an average hide disagreement?">
          <p>Yes. If estimates span 0–12%, the midpoint can hide how far apart they are. Adding a study can move a trend arrow even when employment stays flat.</p>
          <p>Older summaries sometimes mix job counts, forecasts and estimates based on ads. We give indirect estimates half weight. We show separate results on the national jobs and typical pay pages.</p>
        </DeepDive>

        <DeepDive title="Can one company speak for an industry?">
          <p>Klarna said AI handled two-thirds of its customer service chats. That figure describes one company’s experience. We could not independently check it.</p>
        </DeepDive>

        <DeepDive title="Does faster work mean better pay?">
          <p><a className="underline" href="https://www.brookings.edu/wp-content/uploads/2026/02/20260223_THP_ProWorkerAI_Paper.pdf">Acemoglu, Autor and Johnson (Brookings, February 2026)</a> describe five ways AI changes work. They argue that firms can produce more while paying less for expertise.</p>
          <p><a className="underline" href="https://www.nber.org/papers/w35211">Gans (NBER, 2026)</a> explains how employers can combine tasks into new roles. Estimates based on old job descriptions miss those shifts.</p>
        </DeepDive>

        <DeepDive title="How can we tell if a company uses AI?">
          <p><a className="underline" href="https://www.reveliolabs.com/news/ai-and-work/introduction-the-revelio-ai-labor-market-tracker">Revelio Labs (July 2026)</a> checked which companies advertised jobs that involved bringing AI into the business. The researchers followed a method from <a className="underline" href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5050752">Hosseini Maasoum and Lichtinger (2025)</a>.</p>
          <p>About 5.9% of eligible hiring firms met that test. Their staff grew 27% faster than at the other firms. A job ad alone can’t confirm when a company started using AI.</p>
        </DeepDive>

        <DeepDive title="Why can old job records change?">
          <p><a className="underline" href="https://www.nber.org/papers/w35546">Bloom, Moore, Simon and Wilkie-Rogers (NBER, 2026)</a> studied professional profiles from 2020 to 2026. They found that 19.7% of established U.S. LinkedIn users edited a past job title or description. Mentions of AI rose sharply after 2022.</p>
          <p>Those edits can change historical estimates based on profiles even when the work stayed the same.</p>
        </DeepDive>

        <DeepDive title="What can job scores miss?">
          <p>We chose the five weights. The model compares 22 broad groups, and only eight have survey data from finance chiefs on how AI helps workers. Tasks vary by employer even among people with the same title.</p>
          <p>The model assumes gradual changes. A breakthrough such as self-driving trucks could change a job much faster.</p>
        </DeepDive>

        <DeepDive title="What’s missing from the library?">
          <p>We cover English-language sources. Keyword searches can miss studies, and new papers need time to attract citations.</p>
        </DeepDive>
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
          for review.
        </p>
        <p className="text-base text-[var(--muted)] leading-relaxed">
          We check 11 sources on Mondays, refresh headlines hourly and update download counts monthly. We revise forecasts when new evidence changes the estimate.
        </p>
      </div>
    </article>
  );
}
