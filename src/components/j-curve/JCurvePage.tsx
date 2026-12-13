"use client";

import InlineDefinition from "@/components/InlineDefinition";
import ExplainerVisual from "@/components/explainer/ExplainerVisual";

import { useRef, useState, useEffect } from "react";
import JCurveChart from "./JCurveChart";
import HistoricalExamples from "./HistoricalExamples";
import IntangibleDiagram from "./IntangibleDiagram";
import ShareSectionBar from "@/components/ShareSectionBar";
import ReadingProgressBar from "@/components/ReadingProgressBar";


export default function JCurvePage() {
  return (
    <article className="max-w-[740px] mx-auto">
      <ReadingProgressBar />
      {/* ───── Header ───── */}
      <header className="mt-5 sm:mt-8">
        <h1 className="publication-title">Why can work slow down when a company adds AI?</h1>
        <p className="publication-deck">Workers may finish less while learning a new tool. If the training pays off, they can finish more per hour later.</p>
      </header>
      <ExplainerVisual
        title="The productivity J-curve"
        caption="This example shows how the numbers can dip and recover. Select a stage to see why."
        framed
        context={<p>The J-curve is one possible pattern. We don’t yet know whether U.S. productivity will follow it as companies adopt AI.</p>}
      >
        <JCurveChart />
      </ExplainerVisual>
      {/* ───── Section 1: The Paradox ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <SectionLabel number="01" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">
            How long did it take with other inventions?
          </h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>
              Factories used electric motors for decades before output per hour grew much faster. In 1987, economist Robert Solow noticed a similar delay with computers.
            </p>
          </div>

          {/* Stat callout */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <StatCard
              value="~40 yrs"
              label="Electricity"
              sublabel="From early motors to faster growth"
              color="#f59e0b"
            />
            <StatCard
              value="~25 yrs"
              label="Computers"
              sublabel="From early use to faster growth"
              color="#5C61F6"
            />
            <StatCard
              value="?"
              label="AI"
              sublabel="Too early to tell"
              color="#ef4444"
              emphasis
            />
          </div>
        </div>
      </section>

      {/* ───── Section 2: The J-Curve ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <SectionLabel number="02" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">
            Why does the line look like a J?
          </h2>
          <p className="text-md text-[var(--muted)] leading-[1.75] mb-6">
            A{" "}
            <InlineDefinition
              label="general-purpose technology"
              tip="An invention that changes many industries, like electricity or computers."
            />{" "}
            often takes time to master. On the <a href="#lead-visual" className="underline">chart</a>, output per hour falls as teams learn and rises as they put those skills to use.
          </p>

        </div>
      </section>

      {/* ───── Section 3: Why It Happens ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <SectionLabel number="03" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">
            What the numbers can miss
          </h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>
              Say a call center spends a month training staff to use AI. The hours count as work. The skills people gain may never show up as an investment in official figures.
            </p>
          </div>

          <IntangibleDiagram />

          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75]">
            <p>
              <strong className="text-[var(--foreground)]">During training</strong>, the team answers fewer calls per hour.
            </p>
            <p>
              <strong className="text-[var(--foreground)]">Later</strong>, the team answers more calls per hour. The figures can make the improvement look sudden because they missed the earlier investment.
            </p>
          </div>
        </div>
      </section>

      {/* ───── Aside: The Math (Simplified) ───── */}
      <aside className="mt-12 rounded-lg border border-strong bg-[var(--accent-light)] p-4 sm:p-5">
        <details>
          <summary className="cursor-pointer font-semibold text-[var(--accent-text)]">How economists estimate the gap</summary>
          <p className="mt-3 text-base text-[var(--muted)] leading-[1.75] mb-4">
            In this simplified example, economists add the value of training and other investments that the official figures missed.
          </p>

          {/* Equation cards */}
          <div className="space-y-2.5 mb-4">
            <EquationCard
              label="Estimated output"
              equation="Y* = GDP + Uncounted investment"
              note="Output including the skills the team gained"
              color="#22c55e"
            />
            <EquationCard
              label="Measured output"
              equation="Y = GDP"
              note="GDP can miss some of the value of training"
              color="#ef4444"
            />
            <EquationCard
              label="The gap"
              equation="Y* - Y = Unmeasured intangible investment"
              note="The estimated value of the investment left out"
              color="#f59e0b"
            />
          </div>
        </details>
      </aside>

      {/* ───── Section 5: Historical Evidence ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <SectionLabel number="04" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">
            How electricity and computers compare with AI
          </h2>

          <HistoricalExamples />
        </div>
      </section>

      {/* ───── Section 6: What This Means for AI ───── */}
      <section className="mt-12">
        <div className="border-t border-card pt-8">
          <SectionLabel number="05" />
          <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight mb-3">
            What should we look for now?
          </h2>
          <div className="space-y-4 text-md text-[var(--muted)] leading-[1.75] mb-6">
            <p>
              Compare teams doing similar work. After one starts using AI, can it do more per hour at the same quality?
            </p>
          </div>

          {/* Implications grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ImplicationCard
              icon="&#x2191;"
              title="Time"
              body="Include time spent learning the tool and reviewing its answers."
              color="#22c55e"
            />
            <ImplicationCard
              icon="&#x26A0;"
              title="Jobs"
              body="Track hiring and layoffs as the team changes how it works."
              color="#f59e0b"
            />
            <ImplicationCard
              icon="&#x1F4CA;"
              title="Quality"
              body="Count how often customers call back about the same issue."
              color="#5C61F6"
            />
            <ImplicationCard
              icon="&#x1F3ED;"
              title="Costs"
              body="Compare the savings with what the company spent on software and training."
              color="#ef4444"
            />
          </div>

          {/* Co-author's 2026 update */}
          <div className="mt-6 border border-card rounded-xl bg-white p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] mb-2">
              U.S. data · 2026
            </p>
            <h3 className="text-2xl font-bold text-[var(--foreground)] mb-3">
              Has AI raised U.S. productivity?
            </h3>
            <div className="space-y-3 text-base text-[var(--muted)] leading-relaxed">
              <p>
                Economist Chad Syverson puts annual U.S. productivity growth at 2.2% since mid-2022, up from 1.5% in the 2010s. The{" "}
                <a className="text-[var(--accent)] hover:underline" href="https://www.bls.gov/news.release/archives/prod2_12082026.htm">
                  revised BLS release for Q3 2026
                </a>{" "}
                showed output per hour at nonfarm businesses up 2.4% from a year earlier. Neither figure tells us how much AI contributed.
              </p>
            </div>
            <p className="text-xs text-[var(--muted)] mt-4">
              Syverson, C. (2026).{" "}
              <a
                href="https://agglomerations.eig.org/p/understanding-ai-and-productivity"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] hover:underline"
              >
                Understanding AI and Productivity
              </a>
              . Economic Innovation Group.
            </p>
          </div>
        </div>
      </section>

      {/* ───── Closing ───── */}
      <section className="mt-8">
        <div className="border-t border-card pt-8">
          {/* Source citation */}
          <div className="border border-card rounded-lg px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-2">
              Source
            </p>
            <p className="text-base text-[var(--foreground)] leading-relaxed mb-1">
              <strong>Brynjolfsson, E., Rock, D., &amp; Syverson, C.</strong>{" "}
              (2021). The Productivity J-Curve: How Intangibles Complement
              General Purpose Technologies.{" "}
              <em>American Economic Journal: Macroeconomics</em>, 13(1),
              333&ndash;372.
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              <a
                href="https://www.nber.org/papers/w25148"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[var(--accent)] hover:underline"
              >
                NBER Working Paper w25148 &rarr;
              </a>
              <a
                href="https://www.aeaweb.org/articles?id=10.1257/mac.20180386"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[var(--accent)] hover:underline"
              >
                Published Version (AEJ:Macro) &rarr;
              </a>
              <a
                href="https://ide.mit.edu/sites/default/files/publications/2019-04JCurvebrief.final2_.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[var(--accent)] hover:underline"
              >
                MIT IDE Policy Brief &rarr;
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ───── Share ───── */}
      <section className="mb-8">
        <ShareSectionBar
          url="https://jobsdata.ai/j-curve"
          title="The Productivity J-Curve"
          description="Why learning to use AI can slow work down at first"
        />
      </section>
    </article>
  );
}

/* ── Utility components ── */



function SectionLabel({ number }: { number: string }) {
  return (
    <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] mb-3 block">
      {number}
    </span>
  );
}

function StatCard({
  value,
  label,
  sublabel,
  color,
  emphasis,
}: {
  value: string;
  label: string;
  sublabel: string;
  color: string;
  emphasis?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Extract numeric part for count-up animation
  const numMatch = value.match(/~?(\d+)/);
  const targetNum = numMatch ? parseInt(numMatch[1], 10) : null;
  const prefix = value.startsWith("~") ? "~" : "";
  const suffix = value.replace(/~?\d+/, "");

  return (
    <div
      ref={ref}
      className={`stat-card-enter text-center rounded-lg px-3 border${emphasis ? " py-4 relative" : " py-3"}`}
      style={{
        borderColor: emphasis ? `color-mix(in srgb, ${color} 31%, transparent)` : `color-mix(in srgb, ${color} 19%, transparent)`,
        backgroundColor: emphasis ? `color-mix(in srgb, ${color} 7%, transparent)` : `color-mix(in srgb, ${color} 3%, transparent)`,
        ...(emphasis ? { boxShadow: `0 0 16px color-mix(in srgb, ${color} 8%, transparent)` } : {}),
      }}
    >
      {emphasis && (
        <span
          className="absolute top-2 right-2 text-3xs font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full"
          style={{ backgroundColor: `color-mix(in srgb, ${color} 13%, transparent)`, color }}
        >
          Now
        </span>
      )}
      <p
        className={emphasis ? "text-heading-xl font-black" : "text-heading font-black"}
        style={{ color }}
      >
        {targetNum !== null && visible ? (
          <CountUpValue target={targetNum} prefix={prefix} suffix={suffix} />
        ) : emphasis && value === "?" ? (
          <span className="inline-block animate-mystery-pulse">?</span>
        ) : (
          value
        )}
      </p>
      <p className="text-xs font-bold text-[var(--foreground)] mt-0.5">
        {label}
      </p>
      <p className="text-2xs text-[var(--muted)]">{sublabel}</p>
    </div>
  );
}

function CountUpValue({ target, prefix, suffix }: { target: number; prefix: string; suffix: string }) {
  const [current, setCurrent] = useState(0);
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCurrent(target);
      return;
    }

    let start: number | null = null;
    const duration = 800;

    function tick(ts: number) {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [target]);

  return <>{prefix}{current}{suffix}</>;
}

function EquationCard({
  label,
  equation,
  note,
  color,
}: {
  label: string;
  equation: string;
  note: string;
  color: string;
}) {
  return (
    <div
      className="rounded-md px-4 py-3 border-l-3"
      style={{
        borderLeftColor: color,
        borderLeftWidth: 3,
        backgroundColor: `color-mix(in srgb, ${color} 3%, transparent)`,
      }}
    >
      <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color }}>
        {label}
      </p>
      <p
        className="text-md font-mono font-bold text-[var(--foreground)]"
      >
        {equation}
      </p>
      <p className="text-xs text-[var(--muted)] mt-0.5">{note}</p>
    </div>
  );
}

function ImplicationCard({
  icon,
  title,
  body,
  color,
}: {
  icon: string;
  title: string;
  body: string;
  color: string;
}) {
  return (
    <div
      className="rounded-lg px-4 py-3 border"
      style={{ borderColor: `color-mix(in srgb, ${color} 15%, transparent)` }}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-xl" style={{ color }}>
          {icon}
        </span>
        <h4 className="text-base font-bold text-[var(--foreground)]">
          {title}
        </h4>
      </div>
      <p className="text-sm text-[var(--muted)] leading-relaxed">{body}</p>
    </div>
  );
}
