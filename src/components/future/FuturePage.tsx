"use client";

import ExplainerVisual from "@/components/explainer/ExplainerVisual";

import ShareSectionBar from "@/components/ShareSectionBar";
import ReadingProgressBar from "@/components/ReadingProgressBar";

/* ══════════════════════════════════════════════════════════════════════
   From Here to There — A Plausible Path Through the AI Transition
   ══════════════════════════════════════════════════════════════════════ */

export default function FuturePage() {
  return (
    <article className="max-w-[740px] mx-auto">
      <ReadingProgressBar />

      {/* ───── Header ───── */}
      <header className="mt-5 sm:mt-8">
        <h1 className="publication-title">From Here to There</h1>
        <p className="publication-deck">One possible path toward broadly shared prosperity. This is a scenario, not a forecast.</p>
      </header>
      <ExplainerVisual
        title="Seven steps in a possible AI transition"
        caption="Select a step to jump to the evidence and assumptions behind it."
        framed
        context={<p>What would have to happen for AI to make work and life better for more people? Follow seven steps from a hypothetical hiring shock to shorter workweeks. Some steps have good evidence; others are bets. The 15&ndash;25 year horizon is illustrative.</p>}
      >
        <ChainDiagram />
      </ExplainerVisual>

      {/* ═══════════════════════════════════════
          PHASE I: THE DISRUPTION (Near-term)
         ═══════════════════════════════════════ */}

      <PhaseLabel phase="I" title="The Disruption" color="#ef4444" />

      {/* ───── Link 1: Recession + Career Ladder ───── */}
      <section className="mb-12" id="link-1">
        <div className="border-t border-card pt-8">
          <SectionLabel number="01" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">A downturn could narrow the first rung</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>Suppose a downturn makes employers cautious. Firms that can reorganize routine work with AI might leave some junior openings unfilled. A downturn, the extent of any AI contribution, and the employer response are assumptions, not predictions.</p>
            <p>Stanford and ADP&rsquo;s November 2026 release, through October, finds weaker year-over-year employment for younger workers, especially in AI-exposed occupations in its payroll sample. Yale&rsquo;s December 1 update, using national household data through October, finds no clear broad disruption associated with AI. Those are different populations and comparisons: a warning about who gets in is not evidence of a nationwide wave of layoffs.</p>
            <p>In one 2026 NBER working-paper version, Manning and Aguirre identify 6.1 million workers, 4.2% of their sample, in occupations with high task exposure and low estimated capacity to adapt if displaced. A separate chapter version reports 3.3 million using a different sample and specification. These are vulnerability estimates, not jobs lost or a count of people who will need retraining.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="Through Oct."
              label="Young-worker employment weakened most in highly AI-exposed roles in the ADP sample"
              source="Stanford Digital Economy Lab / ADP · Nov. 2026"
              href="https://digitaleconomy.stanford.edu/app/uploads/2026/11/AIEI_MU_Nov26.pdf"
            />
            <EvidenceCard
              stat="No clear broad shift"
              label="National household data do not show clear AI-related labor market disruption"
              source="The Budget Lab at Yale · Dec. 1, 2026"
              href="https://budgetlab.yale.edu/research/tracking-impact-ai-labor-market"
            />
          </div>
          <p className="mt-3 text-sm text-[var(--muted)]">
            <a href="https://www.nber.org/papers/w34705" className="text-[var(--accent-text)] underline underline-offset-2">NBER working paper</a>{" · "}<a href="https://www.nber.org/books-and-chapters/economics-transformative-ai/how-adaptable-are-american-workers-ai-induced-job-displacement" className="text-[var(--accent-text)] underline underline-offset-2">Chapter version</a>{" · "}<a href="/predictions/early-career-employment-decline" className="text-[var(--accent-text)] underline underline-offset-2">Compare early-career evidence</a>
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          PHASE II: THE POLICY RESPONSE
         ═══════════════════════════════════════ */}

      <PhaseLabel phase="II" title="The Policy Response" color="#5C61F6" />

      {/* ───── Link 2: Industrial Policy ───── */}
      <section className="mb-12" id="link-2">
        <div className="border-t border-card pt-8">
          <SectionLabel number="02" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">Paid apprenticeships could rebuild the first rung</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>A downturn could create pressure to protect pathways into work, but a policy response is not automatic. This scenario bets on paid apprenticeships: supervised practice on real assignments, with a mentor who can explain when a good-looking answer is wrong.</p>
            <p>A 2026 Labor Department evaluation compared participants in selected registered apprenticeship programs with matched community-college and employment-service groups. It estimated higher employment nine quarters after enrollment, with positive findings in IT, healthcare and advanced manufacturing. That is stronger evidence than reporting retention only among people who finish. It is not an evaluation of AI apprenticeships.</p>
            <p>AI-specific programs are starting to appear. DOL released implementation guidance in April 2026. Apprenti says it added AI competencies to standards for more than 30 occupations in November; a December 3 partnership focuses on upskilling incumbent workers, not creating new junior jobs. Neither announcement establishes completion, wage or hiring effects.</p>
            <p>A useful pilot would pay learners to check an AI-generated financial model against source records, explain an error, and get feedback from a supervisor. Track paid starts, completion, and employment and earnings after exit. Count new hires separately from promotions or upskilling among incumbents.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="+7.8–8.8 pp"
              label="Estimated employment difference nine quarters after enrollment, relative to two comparison groups"
              source="U.S. Department of Labor · April 2026"
              href="https://www.dol.gov/index.php/resource-library/impact-registered-and-unregistered-apprenticeship-evidence-scaling-apprenticeship"
            />
            <EvidenceCard
              stat="$1.40–$1.90"
              label="Total employer benefits per $1 spent in the stronger studies reviewed; not net profit or AI-specific"
              source="U.S. Department of Labor research review"
              href="https://www.dol.gov/resource-library/return-investment-roi-employers-registered-apprenticeships"
            />
          </div>
          <p className="mt-3 text-sm text-[var(--muted)]">
            <a href="https://www.dol.gov/newsroom/releases/eta/eta20260429" className="text-[var(--accent-text)] underline underline-offset-2">DOL AI guidance</a>{" · "}<a href="https://apprenticareers.org/ai-skills-across-occupations/" className="text-[var(--accent-text)] underline underline-offset-2">Apprenti standards</a>{" · "}<a href="https://apprenticareers.org/serve2perform-apprenti-partner-expand-ai-adoption-specialist-apprenticeships-nationwide/" className="text-[var(--accent-text)] underline underline-offset-2">December partnership</a>
          </p>
        </div>
      </section>

      {/* ───── Link 3: The Care Economy Reallocation ───── */}
      <section className="mb-12" id="link-3">
        <div className="border-t border-card pt-8">
          <SectionLabel number="03" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">Some workers could move into care and education</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>Scheduling, explaining processes and helping people navigate institutions can transfer across jobs. But moving from medical billing to clinical care is not an automatic step: local hiring, paid training, credentials and state licensing still matter.</p>
            <p>Education staffing gaps differ by subject, school and place. A school that struggles to fill a role is not the same as an unfilled teaching job. Nursing openings likewise include replacements and projected growth; they are not a snapshot of shortages or positions waiting for career switchers.</p>
            <p>This path needs employers willing to fund training and offer wages and schedules people can take. AI might help with practice or paperwork, but there is no basis here for assuming it shortens mandatory supervised training or resolves staffing shortages.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="180,800"
              label="Average annual U.S. registered-nurse openings projected for 2025–35, including replacements"
              source="Bureau of Labor Statistics · 2025–35 projections"
              href="https://www.bls.gov/ooh/healthcare/registered-nurses.htm"
            />
            <EvidenceCard
              stat="By school"
              label="Staffing and hiring difficulty vary; see the survey’s definitions and breakdowns"
              source="NCES School Pulse Panel"
              href="https://nces.ed.gov/surveys/spp/results.asp"
            />
          </div>
        </div>
      </section>

      {/* ───── Link 4: Construction + Entrepreneurship ───── */}
      <section className="mb-12" id="link-4">
        <div className="border-t border-card pt-8">
          <SectionLabel number="04" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">Faster approvals and lower startup costs</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>AI could help staff check permit submissions for missing information. Whether this speeds up approvals depends on review rules and staffing, and safety decisions still require accountable experts. A revised Los Angeles study models the gains from faster approvals; it does not test AI or tell us what would happen nationwide.</p>
            <p>AI may also reduce the work of starting a business. Census filings show how many applications were submitted, not how many firms opened, hired workers, or used AI. The useful follow-up is how many applicants become durable employers, not whether the application count sets a record.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="+12.7%"
              label="Modeled increase in Los Angeles housing production from moving already-started projects forward, if approval time fell 25%"
              source="Revised UCLA Anderson working paper · May 2026"
              href="https://www.anderson.ucla.edu/sites/default/files/document/2026-05/2026-03wp-rev.pdf#page=1"
            />
            <EvidenceCard
              stat="501,609"
              label="U.S. business applications in October 2026, seasonally adjusted; filings, not firm births"
              source="U.S. Census Bureau · Nov. 2026 release"
              href="https://www.census.gov/econ/bfs/pdf/historic/bfs_2026m10.pdf"
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          PHASE III: THE EQUILIBRIUM
         ═══════════════════════════════════════ */}

      <PhaseLabel phase="III" title="The New Equilibrium" color="#10b981" />

      {/* ───── Link 5: Material Abundance ───── */}
      <section className="mb-12" id="link-5">
        <div className="border-t border-card pt-8">
          <SectionLabel number="05" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">Cheaper goods could shift spending toward services</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>Manufacturers are deploying more robots. But a global count of robots does not measure the cost of equipment, cheaper appliances, or jobs returning to the United States. Energy, capital costs, competition and supply chains determine how much of any productivity gain reaches consumers.</p>
            <p>Services already claim a large share of household spending. If goods become cheaper and households keep the savings, more spending could go toward care, education or hospitality. That depends on purchasing power and access; it is not a mechanical consequence of more robots.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="5 million"
              label="Industrial robots in operation worldwide in 2025; installed stock, not a price index"
              source="International Federation of Robotics · Sept. 2026"
              href="https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally"
            />
            <EvidenceCard
              stat="+$52.1B"
              label="October 2026 increase in nominal services spending, at an annual rate, from September; not evidence of an AI effect"
              source="Bureau of Economic Analysis · Nov. 25, 2026"
              href="https://www.bea.gov/news/2026/personal-income-and-outlays-october-2026"
            />
          </div>
        </div>
      </section>

      {/* ───── Link 6: The Service Economy Blooms ───── */}
      <section className="mb-12" id="link-6">
        <div className="border-t border-card pt-8">
          <SectionLabel number="06" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">More people could afford time with a teacher or care team</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>A string quartet cannot play faster without changing the performance. That is the intuition behind Baumol&rsquo;s cost disease: when productivity grows more quickly elsewhere, services that still need human time can become relatively expensive. But higher prices do not automatically create good jobs. People or public budgets must be able to pay for the service.</p>
            <p>Tutoring offers a concrete example. A 2026 randomized study of middle-school math practice finds that AI feedback can add value when it is deliberately designed to help students learn from mistakes. That does not mean it replaces a tutor or that expanding tutoring creates millions of positions. In care, digital intake may reduce paperwork or surface unmet demand, but triage safety, reimbursement and workforce capacity determine what happens next.</p>
            <p>The test is whether access, outcomes and job quality improve together: who gets served, how long they wait, what they learn or recover, and what workers earn.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="6,000+"
              label="Middle-school students in a randomized study of AI feedback during math practice; not an estimate of tutoring jobs"
              source="Oreopoulos et al. · NBER working paper, 2026"
              href="https://www.nber.org/papers/w35621"
            />
          </div>
        </div>
      </section>

      {/* ───── Link 7: The Work Week and the Good Life ───── */}
      <section className="mb-12" id="link-7">
        <div className="border-t border-card pt-8">
          <SectionLabel number="07" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">Some workers could trade productivity gains for time</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>Picture a four-day week without a pay cut. Automation might make that possible for some jobs, but hours only fall if employers and workers choose to share the gains that way. A compressed forty-hour week is a different outcome from working fewer hours.</p>
            <p>A multi-country study of organizations trying a paid four-day week found better worker well-being after the trial. It did not test whether AI enabled shorter hours or whether the change can spread to jobs that need continuous coverage.</p>
            <p>This scenario ends with a choice, not a forecast: produce more, pay more, or give people back time. What to watch is paid hours alongside wages and output, not hours alone.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="141"
              label="Organizations in a four-day workweek study; worker well-being improved in participating organizations"
              source="Fan et al. · Nature Human Behaviour, 2025"
              href="https://www.nature.com/articles/s41562-025-02259-6"
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          CODA: Conditionals
         ═══════════════════════════════════════ */}
      <section className="mb-12">
        <div className="border-t border-card pt-8">
          <SectionLabel number="08" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">
            What has to go right
          </h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>
              This is a scenario, not a prophecy. Every link in the chain
              is conditional. If enough of these conditions fail, the
              more likely outcome is Acemoglu&rsquo;s &ldquo;so-so
              automation&rdquo; &mdash; a long period of modest
              productivity gains, continued labor share decline, and
              rising inequality without compensating abundance. Not
              dystopia, but stagnation. Here are the things that must
              hold for the better path:
            </p>
          </div>

          <div className="space-y-3 mb-6">
            <ConditionalCard
              condition="Policy acts during the window"
              risk="Recessions create political will, but it can be captured by incumbents who prefer subsidies over structural reform. Tax credits can encourage AI adoption without creating paid pathways into new work."
            />
            <ConditionalCard
              condition="Care economy transitions are funded at scale"
              risk="Funding a pilot is not the same as financing paid training, supervision and hiring at scale. Local employers have to offer enough positions for the transition to work."
            />
            <ConditionalCard
              condition="Firms choose augmentation over pure automation"
              risk="The Turing Trap is real. If firms optimize for headcount reduction rather than worker productivity, the career ladder stays broken. This is a corporate governance question as much as a technology question."
            />
            <ConditionalCard
              condition="Market concentration doesn't capture the gains"
              risk="If a few dominant firms capture AI's productivity gains through market power (Bessen's 'New Goliaths'), the abundance doesn't reach consumers or workers. Antitrust enforcement is a prerequisite."
            />
            <ConditionalCard
              condition="Machine fluency doesn't become the new inequality"
              risk="If effective AI training and better tools go mainly to workers who already have good jobs, the transition can widen existing gaps. Track access and outcomes by worker group."
            />
            <ConditionalCard
              condition="The reduced work week is chosen, not imposed"
              risk="If productivity gains are captured by firms as profit rather than shared as reduced hours, workers get the displacement without the leisure. The historical precedent required strong labor bargaining power."
            />
          </div>
        </div>
      </section>

      {/* ───── Closing ───── */}
      <section className="mb-12">
        <div className="border-t border-card pt-8">
          <blockquote className="border-l-4 border-[var(--accent)] bg-[var(--accent-light)] rounded-r-lg p-4 sm:p-5">
            <p
              className="text-lg sm:text-xl text-[var(--foreground)] leading-[1.75] font-medium"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              Baumol&rsquo;s cost disease is a feature, not a bug. The
              relative expense of human services stops being a budget
              problem and starts being a labor market solution. That is
              where the jobs are, and they&rsquo;re jobs worth having.
            </p>
          </blockquote>

          <div className="mt-6 space-y-4 text-md text-[var(--muted)] leading-[1.75]">
            <p>
              This path depends less on what a model can do in a demo than on what institutions choose to do with the gains. There are plausible alternatives at every step.
            </p>

          </div>

          <p className="mt-8 text-sm text-[var(--muted)]">
            Evidence reviewed December 6, 2026. Each step links to its evidence; the links between steps are assumptions, not findings.
            Explore the <a href="/research" className="text-[var(--accent-text)] underline underline-offset-2">research library</a> and <a href="/predictions" className="text-[var(--accent-text)] underline underline-offset-2">charts</a>.
          </p>
        </div>
      </section>

      {/* ───── Share ───── */}
      <section className="mb-8">
        <ShareSectionBar
          url="https://jobsdata.ai/future"
          title="From Here to There"
          description="A plausible path through the AI transition"
        />
      </section>
    </article>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   Utility Components
   ══════════════════════════════════════════════════════════════════════ */

function SectionLabel({ number }: { number: string }) {
  return (
    <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] mb-3 block">
      {number}
    </span>
  );
}

function PhaseLabel({
  phase,
  title,
  color,
}: {
  phase: string;
  title: string;
  color: string;
}) {
  return (
    <div className="mb-6 mt-4">
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
          style={{ backgroundColor: color }}
        >
          {phase}
        </div>
        <h3
          className="text-xl sm:text-2xl font-bold tracking-tight"
          style={{ color }}
        >
          {title}
        </h3>
        <div
          className="flex-1 h-px"
          style={{ backgroundColor: color + "30" }}
        />
      </div>
    </div>
  );
}

/* ── Chain Diagram ── */

const CHAIN_LINKS = [
  { id: 1, label: "A downturn narrows the first rung", color: "#ef4444", phase: "I" },
  { id: 2, label: "Paid apprenticeships", color: "#5C61F6", phase: "II" },
  { id: 3, label: "Paths into care and education", color: "#5C61F6", phase: "II" },
  { id: 4, label: "Approvals and entrepreneurship", color: "#5C61F6", phase: "II" },
  { id: 5, label: "Cheaper goods", color: "#10b981", phase: "III" },
  { id: 6, label: "More access to human services", color: "#10b981", phase: "III" },
  { id: 7, label: "Shorter working weeks", color: "#10b981", phase: "III" },
];

const CHAIN_PHASES = [
  { id: "I", title: "Disruption" },
  { id: "II", title: "Policy response" },
  { id: "III", title: "New equilibrium" },
];

function ChainDiagram() {
  return (
    <ol className="grid gap-4 sm:grid-cols-3 sm:gap-3">
      {CHAIN_PHASES.map((phase) => {
        const links = CHAIN_LINKS.filter((link) => link.phase === phase.id);
        return (
          <li key={phase.id} className="min-w-0 border-t-[3px] pt-2" style={{ borderColor: links[0].color }}>
            <h3 className="mb-2 font-serif text-heading-sm font-semibold text-[var(--heading)]">
              {phase.title}
            </h3>
            <ol className="border-l border-card pl-2.5">
              {links.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#link-${link.id}`}
                    className="group flex min-h-10 items-baseline gap-2 rounded-md px-1.5 py-2 text-base leading-snug text-[var(--foreground)] no-underline hover:bg-[var(--accent-light)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <span aria-hidden="true" className="font-mono text-sm tabular-nums text-[var(--muted)]">
                      {String(link.id).padStart(2, "0")}
                    </span>
                    <span>{link.label}</span>
                    <span aria-hidden="true" className="ml-auto shrink-0 text-[var(--accent-text)] motion-safe:transition-transform motion-safe:group-hover:translate-y-0.5">
                      &darr;
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </li>
        );
      })}
    </ol>
  );
}

/* ── Evidence Card ── */

function EvidenceCard({ stat, label, source, href }: {
  stat: string;
  label: string;
  source: string;
  href: string;
}) {
  return (
    <div className="min-w-0 border-l-[3px] border-[var(--accent)] bg-[var(--accent-light)]/35 px-3 py-2.5">
      <p className="font-serif text-heading-sm font-bold tabular-nums text-[var(--heading)]">{stat}</p>
      <p className="mt-1 text-sm leading-snug text-[var(--muted)]">{label}</p>
      <a href={href} className="mt-2 inline-block text-xs text-[var(--accent-text)] underline underline-offset-2">{source}</a>
    </div>
  );
}

function ConditionalCard({
  condition,
  risk,
}: {
  condition: string;
  risk: string;
}) {
  return (
    <div className="rounded-lg border border-amber-200/80 bg-amber-50/50 p-4 sm:p-6">
      <h4 className="text-base font-bold text-[var(--foreground)] mb-1.5">
        {condition}
      </h4>
      <p className="text-sm text-[var(--muted)] leading-relaxed">
        {risk}
      </p>
    </div>
  );
}
