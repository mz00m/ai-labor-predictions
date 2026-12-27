"use client";

import { hiringContext, latestDecline, payrollLimit } from "@/lib/early-career-evidence";
import ExplainerVisual from "@/components/explainer/ExplainerVisual";

import ShareSectionBar from "@/components/ShareSectionBar";
import ReadingProgressBar from "@/components/ReadingProgressBar";

/* ══════════════════════════════════════════════════════════════════════
   Could AI give us a shorter workweek? — A Plausible Path Through the AI Transition
   ══════════════════════════════════════════════════════════════════════ */

export default function FuturePage() {
  return (
    <article className="max-w-[740px] mx-auto">
      <ReadingProgressBar />

      {/* ───── Header ───── */}
      <header className="mt-5 sm:mt-8">
        <h1 className="publication-title">Could AI give us a shorter workweek?</h1>
        <p className="publication-deck">If AI saves everyone on a team eight hours a week, the boss could take on more orders. Workers could ask for Fridays off at the same pay. Who gets to decide?</p>
      </header>
      <ExplainerVisual
        title="One way work could change over the next 15 to 25 years"
        caption="Choose a step to see the research behind it. The story is one possible future."
        framed
      >
        <ChainDiagram />
      </ExplainerVisual>

      {/* ═══════════════════════════════════════
          PHASE I: THE DISRUPTION (Near-term)
         ═══════════════════════════════════════ */}

      <PhaseLabel phase="I" title="The hiring slowdown" color="#ef4444" />

      {/* ───── Link 1: Recession + Career Ladder ───── */}
      <section className="mb-12" id="link-1">
        <div className="border-t border-card pt-8">
          <SectionLabel number="01" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">Fewer openings for beginners</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>In a slowdown, a company might use AI to draft reports and leave a junior job vacant. That makes it harder to get a first job even if nobody gets laid off.</p>
            <p>A broader hiring slowdown can also make first jobs harder to find. Payroll records count people employed, so they can’t tell us how many openings disappeared.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat={`${latestDecline}% fewer young workers`}
              label={`At the same U.S. firms, employment fell this much for ages 22–25 in the most AI-exposed jobs in the year to November 2026. ${payrollLimit}`}
              source="Stanford Digital Economy Lab / ADP · Dec. 2026"
              href="https://digitaleconomy.stanford.edu/app/uploads/2026/12/AIEI_MU_Dec26.pdf"
            />
            <EvidenceCard
              stat="U.S. employment"
              label="Yale found no clear nationwide shift tied to AI in household survey data through November 2026."
              source="The Budget Lab at Yale · Dec. 17, 2026"
              href="https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/"
            />
          </div>
          <p className="mt-3 text-sm text-[var(--muted)]">
            <a href="https://www.nber.org/papers/w34705" className="text-[var(--accent-text)] underline underline-offset-2">NBER working paper</a>{" · "}<a href="https://www.nber.org/books-and-chapters/economics-transformative-ai/how-adaptable-are-american-workers-ai-induced-job-displacement" className="text-[var(--accent-text)] underline underline-offset-2">Chapter version</a>{" · "}<a href={hiringContext} className="text-[var(--accent-text)] underline underline-offset-2">What could explain the decline?</a>
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          PHASE II: THE POLICY RESPONSE
         ═══════════════════════════════════════ */}

      <PhaseLabel phase="II" title="New ways into work" color="#5C61F6" />

      {/* ───── Link 2: Industrial Policy ───── */}
      <section className="mb-12" id="link-2">
        <div className="border-t border-card pt-8">
          <SectionLabel number="02" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">Get paid to learn on the job</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>A new hire checks an AI-generated budget against invoices. A supervisor shows them how to spot a missing expense. The apprentice gets paid to learn.</p>
            <p>U.S. studies suggest apprenticeships help people find work. We still need results for programs that teach AI skills.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="About 8 more in 100"
              label="After 27 months, apprentices were more likely to have jobs than similar people in two comparison groups."
              source="U.S. Department of Labor · April 2026"
              href="https://www.dol.gov/index.php/resource-library/impact-registered-and-unregistered-apprenticeship-evidence-scaling-apprenticeship"
            />
            <EvidenceCard
              stat="$1.40–$1.90"
              label="Estimated benefits to employers per dollar spent on apprenticeships in the strongest studies."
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
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">Train for a job in a hospital or school</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>A hospital could pay a billing clerk to train as a nurse. The clerk knows how to work with patients but still needs clinical training and a license.</p>
            <p>For a parent changing careers, paid training and a workable shift may decide whether they can take the job.</p>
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
              source="NCES School Pulse Panel"
              label="See which teaching positions schools struggle to fill."
              href="https://nces.ed.gov/surveys/spp/results.asp"
            />
          </div>
        </div>
      </section>

      {/* ───── Link 4: Construction + Entrepreneurship ───── */}
      <section className="mb-12" id="link-4">
        <div className="border-t border-card pt-8">
          <SectionLabel number="04" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">Less paperwork for small businesses</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>AI could flag a missing drawing before a builder files a permit. That could save weeks of waiting for a second review.</p>
            <p>The Los Angeles study below estimates the benefits of faster approvals. It didn’t test AI.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="+12.7%"
              label="Estimated increase in housing production from existing projects if Los Angeles cut approval times by a quarter."
              source="Journal of Urban Economics · 2026"
              href="https://www.anderson.ucla.edu/sites/default/files/document/2026-05/2026-03wp-rev.pdf#page=1"
            />
            <EvidenceCard
              stat="513,508"
              label="U.S. business applications in November 2026, adjusted for seasonal patterns. Some applicants never open a business."
              source="U.S. Census Bureau · Dec. 11, 2026 release"
              href="https://www.census.gov/econ/bfs/current/index.html"
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          PHASE III: THE EQUILIBRIUM
         ═══════════════════════════════════════ */}

      <PhaseLabel phase="III" title="Who benefits?" color="#10b981" />

      {/* ───── Link 5: Material Abundance ───── */}
      <section className="mb-12" id="link-5">
        <div className="border-t border-card pt-8">
          <SectionLabel number="05" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">What would families do with the savings?</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>Suppose robots make refrigerators cheaper to build. A family could spend the savings on child care if the store cuts the price.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="5 million"
              label="Industrial robots in use worldwide in 2025."
              source="International Federation of Robotics · Sept. 2026"
              href="https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally"
            />
            <EvidenceCard
              stat="+$70.4B"
              label="Rise in the seasonally adjusted annual rate of U.S. consumer spending on services from October to November 2026, before adjusting for inflation."
              source="Bureau of Economic Analysis · Dec. 23, 2026"
              href="https://www.bea.gov/news/2026/personal-income-and-outlays-november-2026"
            />
          </div>
          <p className="mt-3 text-sm text-[var(--muted)]">
            In its <a className="text-[var(--accent-text)] underline underline-offset-2" href="https://www.bea.gov/news/2026/personal-income-and-outlays-october-2026">November 25 release</a>, the bureau reported a $52.1 billion rise in that annual rate from September to October. Neither figure tells us how many jobs services added.
          </p>
        </div>
      </section>

      {/* ───── Link 6: The Service Economy Blooms ───── */}
      <section className="mb-12" id="link-6">
        <div className="border-t border-card pt-8">
          <SectionLabel number="06" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">More time with a tutor or nurse</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>A tutor can use AI to spot mistakes on a worksheet and spend the lesson explaining why a student keeps making them. A clinic could let patients fill out forms at home and give nurses more time for questions.</p>
            <p>Would more students get help? Would patients wait less? Those are the results to look for.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="6,000+"
              label="Middle school students took part in a trial that found AI feedback helped them learn from math mistakes."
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
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">A four-day week at the same pay</h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>A team that finishes its work in 32 hours could take Friday off at full pay. A hospital would still need someone on the Friday shift.</p>
            <p>One study found that workers felt better after switching to a four-day week. The study didn’t test AI.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidenceCard
              stat="141"
              label="Organizations tried a shorter workweek without cutting pay."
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

          <div className="space-y-3 mb-6">
            <ConditionalCard
              condition="Employers hire beginners"
              risk="Count new apprentices separately from people who already had jobs."
            />
            <ConditionalCard
              condition="Training leads to a job"
              risk="Check how many trainees find work nearby and what they earn."
            />
            <ConditionalCard
              condition="Workers get better tools"
              risk="Track whether people can serve more customers or do better work."
            />
            <ConditionalCard
              condition="Customers share the savings"
              risk="Compare what it costs to make a product with what shoppers pay."
            />
            <ConditionalCard
              condition="Training reaches everyone"
              risk="Check who gets paid time to learn new tools."
            />
            <ConditionalCard
              condition="Workers keep their pay"
              risk="Look at weekly earnings alongside hours worked."
            />
          </div>
        </div>
      </section>

      {/* ───── Closing ───── */}
      <section className="mb-12">
        <div className="border-t border-card pt-8">
          <p className="mt-8 text-sm text-[var(--muted)]">
            Explore the <a href="/research" className="text-[var(--accent-text)] underline underline-offset-2">research library</a> and <a href="/predictions" className="text-[var(--accent-text)] underline underline-offset-2">charts</a>.
          </p>
        </div>
      </section>

      {/* ───── Share ───── */}
      <section className="mb-8">
        <ShareSectionBar
          url="https://jobsdata.ai/future"
          title="Could AI give us a shorter workweek?"
          description="What if AI saved a day of work each week? See who could get that time back and how beginners might find their first jobs."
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
  { id: 1, label: "Fewer first jobs", color: "#ef4444", phase: "I" },
  { id: 2, label: "Paid apprenticeships", color: "#5C61F6", phase: "II" },
  { id: 3, label: "Paths into care and education", color: "#5C61F6", phase: "II" },
  { id: 4, label: "Faster permits", color: "#5C61F6", phase: "II" },
  { id: 5, label: "Cheaper goods", color: "#10b981", phase: "III" },
  { id: 6, label: "More time for people", color: "#10b981", phase: "III" },
  { id: 7, label: "Shorter working weeks", color: "#10b981", phase: "III" },
];

const CHAIN_PHASES = [
  { id: "I", title: "Hiring slowdown" },
  { id: "II", title: "New ways into work" },
  { id: "III", title: "Who benefits?" },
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
