"use client";

import InlineDefinition from "@/components/InlineDefinition";
import ExplainerVisual from "@/components/explainer/ExplainerVisual";

import Link from "next/link";
import GPTTimeline from "./GPTTimeline";
import CompressionComparison from "./CompressionComparison";
import RevolutionCards from "./RevolutionCards";
import ComparisonMatrix from "./ComparisonMatrix";
import ForecastColumns from "./ForecastColumns";
import VulnerabilityTable from "./VulnerabilityTable";
import DiffusionComparison from "./DiffusionComparison";
import ShareSectionBar from "@/components/ShareSectionBar";
import ReadingProgressBar from "@/components/ReadingProgressBar";
import CursorSpotlight from "@/components/delights/CursorSpotlight";

export default function HistoryPage() {
  return (
    <article className="max-w-[740px] mx-auto">
      <ReadingProgressBar />
      {/* ───── Header ───── */}
      <header className="mt-5 sm:mt-8">
        <h1 className="publication-title">How did earlier inventions change jobs?</h1>
        <p className="publication-deck">Steam engines, electricity and computers created new jobs. Workers who lost their old jobs often had to learn different skills.</p>
      </header>
      <ExplainerVisual
        title="How work changes as a technology spreads"
        caption="Choose a stage to compare the past with one possible future for AI."
        framed
        context={<p>Factories could rearrange machines once each had its own electric motor. Companies using AI may rethink who does each task.</p>}
      >
        <CursorSpotlight>
          <GPTTimeline />
        </CursorSpotlight>
      </ExplainerVisual>
      {/* ───── Section 2: The Pattern ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <SectionLabel number="01" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">
            How fast can jobs change?
          </h2>
          <p className="text-md text-[var(--muted)] leading-[1.75] mb-6">
            Economists call an invention that changes many industries a{" "}
            <a
              href="https://en.wikipedia.org/wiki/General-purpose_technology"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)] transition-colors"
            >general-purpose technology</a>. We use{" "}
            <InlineDefinition
              label="five stages"
              tip="JobsData adapted these stages from Carlota Perez (2002) and Lipsey, Carlaw &amp; Bekar (2005). Their order and timing can vary."
            />{" "}
            to compare steam power, electricity and computers with{" "}
            <a
              href="https://en.wikipedia.org/wiki/Generative_pre-trained_transformer"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--accent)]/40 hover:decoration-[var(--accent)] transition-colors"
            >AI models like GPT</a>.
          </p>

          {/* Speed compression visualization */}
          <CompressionComparison />

          {/* "This time might be different" counterpoint */}
          <div className="mt-6 rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 sm:p-5">
            <p className="text-base font-bold text-[var(--foreground)] mb-1.5">
              What could be different about AI?
            </p>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              AI can draft a contract. A client may still want a lawyer to negotiate the terms and explain the risks.
            </p>
            <p className="text-xs text-[var(--muted)] mt-2">
              Adapted from{" "}
              <a
                href="https://x.com/alexolegimas"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] hover:underline"
              >
                Alex Imas
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* ───── Section 3: The Four Revolutions ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <SectionLabel number="02" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">
            Which jobs changed?
          </h2>
          <p className="text-md text-[var(--muted)] leading-[1.75] mb-6">
            Choose a technology to see which jobs grew and which declined.
          </p>
          <RevolutionCards />
        </div>
      </section>

      {/* ───── Section 4: The Central Insight ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <SectionLabel number="03" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">
            AI can do more than follow rules
          </h2>

          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.8] mb-10">
            <p>
              Autor, Levy &amp; Murnane (2003) showed how computers took over routine tasks. AI can also tackle work that’s hard to spell out step by step, like drafting a legal argument.
            </p>
            <p>
              When that work costs less, more people may pay for it.{" "}
              <Link
                href="/demand-elasticity"
                className="text-[var(--accent)] hover:underline"
              >
                See how a price cut could change hiring
              </Link>
            </p>
          </div>

          {/* Comparison Matrix */}
          <div className="mb-4">
            <p className="text-sm font-bold uppercase tracking-wider text-[var(--muted)] mb-4">
              What became easier to get?
            </p>
            <ComparisonMatrix />
          </div>
        </div>
      </section>

      {/* ───── Section 5: The Honest Forecast ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <SectionLabel number="04" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">
            What might happen next?
          </h2>
          <ForecastColumns />
        </div>
      </section>

      {/* ───── Section 6: Vulnerability Snapshot ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <SectionLabel number="05" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">
            Which jobs could change most?
          </h2>
          <p className="text-md text-[var(--muted)] leading-[1.75] mb-6">
            These dates assume AI spreads quickly. They describe when tasks could change.
          </p>
          <VulnerabilityTable />
          <div className="mt-6 p-4 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <p className="text-md text-[var(--muted)] leading-[1.75]">
              <Link
                href="/task-visualizer"
                className="text-blue-400 hover:text-blue-300 underline underline-offset-2 transition-colors"
              >
                See which tasks AI could change in your job
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ───── Section 7: The Policy Question ───── */}
      <section className="mt-8">
        <div className="border-t border-card pt-8">
          <SectionLabel number="06" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-6">
            Who benefits from new technology?
          </h2>

          {/* Lesson 1 */}
          <div className="mt-8">
            <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">
              Who gets training?
            </h3>
            <p className="text-md text-[var(--muted)] leading-[1.8]">
              The GI Bill helped nearly 8 million veterans get an education or job training by 1956. Today, who will pay for workers to learn new skills?
            </p>
          </div>

          {/* Lesson 2 */}
          <div className="mt-8">
            <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">
              Who earns more?
            </h3>
            <p className="text-md text-[var(--muted)] leading-[1.8]">
              Goldin &amp; Katz found that the U.S. pay advantage for college graduates rose from 39% in 1980 to 79% in 2000. Acemoglu &amp; Restrepo (2022) link much of the widening wage gap to automation.
            </p>
          </div>

          {/* Lesson 3 */}
          <div className="mt-10">
            <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">
              Who can find another job?
            </h3>
            <p className="text-md text-[var(--muted)] leading-[1.8]">
              <a href="https://www.nber.org/papers/w30389" className="text-[var(--accent-text)] underline underline-offset-2">Research on U.S. jobs since 1940</a> shows how new occupations emerge. A worker who loses a job today may still face a long search or a pay cut.
            </p>
          </div>
        </div>
      </section>

      {/* ───── Section: Diffusion Comparison Source ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <DiffusionComparison />
        </div>
      </section>

      {/* ───── Key Sources ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <p className="text-sm font-bold uppercase tracking-widest text-[var(--muted)] mb-4">
            Key Sources
          </p>
          <div className="space-y-4">
            <SourceCard
              title="The History of Technological Anxiety and the Future of Economic Growth: Is This Time Different?"
              authors="Joel Mokyr, Chris Vickers, Nicolas L. Ziebarth"
              journal="Journal of Economic Perspectives, Vol. 29, No. 3 (2015)"
              url="https://pubs.aeaweb.org/doi/pdfplus/10.1257/jep.29.3.31"
              note="Predictions of mass unemployment often missed the mark. Workers who lost jobs still paid a price."
            />
            <SourceCard
              title="Technological Revolutions and Financial Capital"
              authors="Carlota Perez"
              journal="Edward Elgar Publishing (2002)"
              url="https://en.wikipedia.org/wiki/Technological_Revolutions_and_Financial_Capital"
              note="Perez describes how investment in a technology changes as more people use it."
            />
            <SourceCard
              title="The Computer and the Dynamo: An Historical Perspective on the Modern Productivity Paradox"
              authors="Paul David"
              journal="American Economic Review, Vol. 80, No. 2 (1990)"
              url="https://www.jstor.org/stable/2006600"
              note="Factories took decades to make full use of electric power."
            />
            <SourceCard
              title="Economic Possibilities for our Grandchildren"
              authors="John Maynard Keynes"
              journal="Essays in Persuasion (1930)"
              url="https://www.aspeninstitute.org/wp-content/uploads/files/content/upload/Intro_and_Section_I.pdf"
              note="In 1930, Keynes imagined a 15-hour workweek within a century."
            />
          </div>
        </div>
      </section>

      {/* ───── Share ───── */}
      <section className="mt-8">
        <ShareSectionBar
          url="https://jobsdata.ai/history"
          title="How did earlier inventions change jobs?"
          description="What steam power, electricity and computers can teach us about AI."
        />
      </section>
    </article>
  );
}

function SectionLabel({ number }: { number: string }) {
  return (
    <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] mb-3 block">
      {number}
    </span>
  );
}

function SourceCard({
  title,
  authors,
  journal,
  url,
  note,
}: {
  title: string;
  authors: string;
  journal: string;
  url: string;
  note: string;
}) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block border border-card rounded-lg p-4 sm:p-5 hover:border-[var(--accent)]/30 transition-colors group"
    >
      <p className="text-base font-bold text-[var(--foreground)] leading-snug group-hover:text-[var(--accent)] transition-colors">
        {title}
      </p>
      <p className="text-xs text-[var(--muted)] mt-1">
        {authors} &middot; {journal}
      </p>
      <p className="text-sm text-[var(--muted)] leading-relaxed mt-2">
        {note}
      </p>
    </a>
  );
}
