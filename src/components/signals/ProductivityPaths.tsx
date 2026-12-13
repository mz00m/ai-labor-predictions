"use client";

import { useState, useEffect, type JSX } from "react";
import Link from "next/link";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface PathConfig {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  icon: JSX.Element;
  description: string;
  researchDetail: JSX.Element;
  example: string;
}

/* ------------------------------------------------------------------ */
/*  Icons (inline SVG, 20×20, stroke-based)                           */
/* ------------------------------------------------------------------ */

const ReduceIcon = (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {/* Person with downward arrow */}
    <circle cx="8" cy="5" r="2.5" />
    <path d="M3 17v-1a4 4 0 014-4h2a4 4 0 014-4v1" />
    <path d="M15 8v7m0 0l-2.5-2.5M15 15l2.5-2.5" />
  </svg>
);

const AmplifyIcon = (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {/* Upward trend with multiplier */}
    <polyline points="3 15 8 9 12 12 17 5" />
    <polyline points="13 5 17 5 17 9" />
    <path d="M3 4v0" strokeWidth="0" />
    <text
      x="2"
      y="8"
      fontSize="7"
      fontWeight="bold"
      fill="currentColor"
      stroke="none"
      fontFamily="system-ui"
    >
      ×
    </text>
  </svg>
);

const ExpandIcon = (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {/* Branching paths */}
    <path d="M4 16V10" />
    <path d="M4 10l6-6" />
    <path d="M4 10l6 0" />
    <path d="M4 10l3 5" />
    <circle cx="10" cy="4" r="1.5" />
    <circle cx="10" cy="10" r="1.5" />
    <circle cx="7" cy="15" r="1.5" />
  </svg>
);

const JCurveIcon = (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {/* J-shaped curve: dips then rises */}
    <path d="M3 6c0 4 2 8 5 8s3-2 4-5c1-3 2-5 5-5" />
  </svg>
);

const LightningIcon = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M9 1L3 9h4l-1 6 6-8H8l1-6z" />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Path configuration                                                 */
/* ------------------------------------------------------------------ */

const PATHS: PathConfig[] = [
  {
    id: "reduce",
    title: "Cut staff",
    subtitle: "Same output, fewer workers",
    color: "#dc2626",
    icon: ReduceIcon,
    description:
      "A company might leave jobs open when people quit.",
    researchDetail: (
      <>
        <p>
          In ADP payroll data, employment among 22–25-year-olds fell 4.2% in jobs most exposed to AI and 1.3% in the least exposed over the year to October 2026. The figures don’t tell us why.
        </p>
        <p className="mt-2">
          <a href="https://digitaleconomy.stanford.edu/app/uploads/2026/11/AIEI_MU_Nov26.pdf" className="text-[var(--accent-text)] underline underline-offset-2">Stanford Digital Economy Lab and ADP · November 2026</a>{" · "}
          <Link href="/predictions/early-career-employment-decline" className="text-[var(--accent-text)] underline underline-offset-2">Compare early-career evidence</Link>
        </p>
      </>
    ),
    example:
      "Two agents leave. The rest of the team answers the same number of calls with help from AI.",
  },
  {
    id: "amplify",
    title: "Do more",
    subtitle: "Same team, more output",
    color: "#16a34a",
    icon: AmplifyIcon,
    description:
      "A company can use the time it saves to clear a backlog.",
    researchDetail: (
      <>
        <p>
          At one company, support staff using AI solved 15% more problems per hour on average.
        </p>
        <p className="mt-2">
          <a
            href="https://academic.oup.com/qje/article/140/2/889/7990658"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            Brynjolfsson, Li &amp; Raymond (2025)
          </a>{" "}
          &mdash; Quarterly Journal of Economics
        </p>
        <p className="mt-2">
          <a
            href="https://arxiv.org/abs/2601.07573"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            Gans (2026)
          </a>{" "}
          explains why AI can help with one task and slow down another that looks similar.
        </p>
      </>
    ),
    example:
      "A support team answers more calls each day without hiring extra staff.",
  },
  {
    id: "expand",
    title: "Expand",
    subtitle: "Offer new services",
    color: "#5C61F6",
    icon: ExpandIcon,
    description:
      "Lower costs can make a new service affordable.",
    researchDetail: (
      <>
        <p>
          Whether a company hires more people depends on its customers and its costs.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-md px-3 py-2 border border-accent/20 bg-accent/[0.04]">
            <p className="text-xs font-bold text-accent mb-0.5">
              Customers
            </p>
            <p className="text-xs text-[var(--muted)]">
              Will people buy more if prices fall?
            </p>
          </div>
          <div className="rounded-md px-3 py-2 border border-[#22c55e]/20 bg-signal-positive/[0.04]">
            <p className="text-xs font-bold text-signal-positive mb-0.5">
              Costs
            </p>
            <p className="text-xs text-[var(--muted)]">
              Will AI save enough to cut prices?
            </p>
          </div>
        </div>
        <p className="mt-2">
          As ATMs spread, U.S. banks opened more branches with fewer tellers per branch (
          <a
            href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2690435"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            Bessen, 2015
          </a>
          ).
        </p>
        <Link
          href="/demand-elasticity"
          className="inline-flex items-center gap-1 mt-3 text-sm font-bold text-[var(--accent)] hover:underline"
        >
          Try a price cut
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4.5 2.5L8 6L4.5 9.5" />
          </svg>
        </Link>
      </>
    ),
    example:
      "A company shelves a project that needs 50 engineers. If AI brings that down to 10, the company can afford to start and hires 10 people.",
  },
];

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function PathCard({
  path,
  isExpanded,
  onToggle,
  reducedMotion,
}: {
  path: PathConfig;
  isExpanded: boolean;
  onToggle: () => void;
  reducedMotion: boolean;
}) {
  return (
    <div
      className={`rounded-xl border ${
        isExpanded ? "border-black/[0.12] shadow-sm" : "border-card"
      } bg-white`}
      style={{
        transition: reducedMotion ? "none" : "border-color 150ms ease, box-shadow 150ms ease",
      }}
    >
      <button
        onClick={onToggle}
        className="w-full text-left p-4 sm:p-5 cursor-pointer"
        aria-expanded={isExpanded}
      >
        {/* Colored icon circle */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center mb-3"
          style={{ backgroundColor: path.color + "1a", color: path.color }}
        >
          {path.icon}
        </div>

        {/* Title + subtitle */}
        <p
          className="text-base font-bold uppercase tracking-[0.04em] mb-0.5"
          style={{ color: path.color }}
        >
          {path.title}
        </p>
        <p className="text-md font-semibold text-[var(--foreground)] mb-2">
          {path.subtitle}
        </p>
        <p className="text-sm text-[var(--muted)] leading-relaxed">
          {path.description}
        </p>

        {/* Expand hint */}
        <span
          className="mt-3 flex items-center gap-1 text-xs"
          style={{ color: path.color }}
        >
          {isExpanded ? "Collapse" : "See research"}
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={isExpanded ? "rotate-180" : ""}
            style={{
              transition: reducedMotion ? "none" : "transform 200ms ease",
            }}
            aria-hidden="true"
          >
            <path d="M3 4.5L6 7.5L9 4.5" />
          </svg>
        </span>
      </button>

      {/* Expandable research detail */}
      <div
        style={{
          display: "grid",
          gridTemplateRows: isExpanded ? "1fr" : "0fr",
          transition: reducedMotion
            ? "none"
            : "grid-template-rows 350ms ease",
        }}
      >
        <div style={{ overflow: "hidden" }}>
          <div className="px-4 sm:px-5 pb-4 sm:pb-5">
            <div className="border-t border-card pt-4">
              {/* Research */}
              <p className="text-2xs font-bold uppercase tracking-[0.08em] text-[var(--muted)] mb-2">
                Research
              </p>
              <div className="text-base text-[var(--muted)] leading-relaxed">
                {path.researchDetail}
              </div>

              {/* Real-world example */}
              <p className="text-2xs font-bold uppercase tracking-[0.08em] text-[var(--muted)] mt-4 mb-2">
                Example
              </p>
              <p className="text-base text-[var(--muted)] leading-relaxed italic">
                {path.example}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BranchConnector() {
  return (
    <>
      {/* Desktop: horizontal branching lines */}
      <div
        className="hidden sm:flex justify-center mb-4"
        aria-hidden="true"
      >
        <svg
          className="w-full"
          height="28"
          viewBox="0 0 300 28"
          preserveAspectRatio="none"
          fill="none"
        >
          {/* Center trunk down */}
          <line
            x1="150"
            y1="0"
            x2="150"
            y2="10"
            stroke="#d1d5db"
            strokeWidth="1.5"
          />
          {/* Horizontal bar */}
          <line
            x1="50"
            y1="10"
            x2="250"
            y2="10"
            stroke="#d1d5db"
            strokeWidth="1.5"
          />
          {/* Left branch */}
          <line
            x1="50"
            y1="10"
            x2="50"
            y2="24"
            stroke="#d1d5db"
            strokeWidth="1.5"
          />
          <polygon points="46,24 50,28 54,24" fill="#d1d5db" />
          {/* Center branch */}
          <line
            x1="150"
            y1="10"
            x2="150"
            y2="24"
            stroke="#d1d5db"
            strokeWidth="1.5"
          />
          <polygon points="146,24 150,28 154,24" fill="#d1d5db" />
          {/* Right branch */}
          <line
            x1="250"
            y1="10"
            x2="250"
            y2="24"
            stroke="#d1d5db"
            strokeWidth="1.5"
          />
          <polygon points="246,24 250,28 254,24" fill="#d1d5db" />
        </svg>
      </div>

      {/* Mobile: simple vertical connector */}
      <div
        className="flex sm:hidden justify-center mb-3"
        aria-hidden="true"
      >
        <div className="flex flex-col items-center">
          <div
            className="w-0 h-4"
            style={{ borderLeft: "1.5px solid #d1d5db" }}
          />
          <svg
            width="8"
            height="6"
            viewBox="0 0 8 6"
            className="shrink-0 -mt-px"
            fill="#d1d5db"
            aria-hidden="true"
          >
            <path d="M0 0L4 6L8 0Z" />
          </svg>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function ProductivityPaths({ embedded = false }: { embedded?: boolean } = {}) {
  const [expandedPaths, setExpandedPaths] = useState<Record<string, boolean>>({
    reduce: false,
    amplify: false,
    expand: false,
  });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const togglePath = (id: string) => {
    setExpandedPaths((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="productivity-paths" style={{ scrollMarginTop: "4rem" }}>
      {/* Subtle pulse animation for starting node */}
      <style>{`
        @keyframes node-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(92, 97, 246, 0.15); }
          50% { box-shadow: 0 0 0 6px rgba(92, 97, 246, 0); }
        }
        .node-pulse {
          animation: node-pulse 2.5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .node-pulse { animation: none; }
        }
      `}</style>

      {/* Section heading */}
      {!embedded && <div className="mb-6">
        <h2 className="text-4xl sm:text-title-sm font-extrabold tracking-tight text-[var(--foreground)]">
          What happens when AI saves time?
        </h2>
        <p className="text-lg text-[var(--muted)] mt-2 max-w-2xl">
          Choose an example to see what employers could do.
        </p>
      </div>}

      {/* Main card with starting node + branching paths */}
      <div className="rounded-xl border border-card bg-white p-4 sm:p-6">
        {/* Starting node */}
        <div className="flex justify-center mb-4">
          <div className="node-pulse inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--accent-light)] border border-[var(--accent)]/20">
            <span style={{ color: "var(--accent)" }}>{LightningIcon}</span>
            <span className="text-base font-semibold text-[var(--foreground)]">
              A team gets more done per hour
            </span>
          </div>
        </div>

        {/* Branch connector */}
        <BranchConnector />

        {/* Three path cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {PATHS.map((path) => (
            <PathCard
              key={path.id}
              path={path}
              isExpanded={expandedPaths[path.id]}
              onToggle={() => togglePath(path.id)}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>

      {/* J-Curve note */}
      <div className="mt-4 rounded-xl border border-card bg-white p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: "#d976061a", color: "#d97706" }}
          >
            {JCurveIcon}
          </div>
          <div>
            <p className="text-md font-bold text-[var(--foreground)] mb-1">
              Why gains can take time
            </p>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              Training can slow a team down before the new tools start saving time.
            </p>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <p className="text-xs text-[var(--muted)]">
                <a
                  href="https://www.nber.org/papers/w24001"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent)] hover:underline"
                >
                  Brynjolfsson, Rock &amp; Syverson (2017)
                </a>{" "}
                &mdash; NBER Working Paper 24001
              </p>
              <Link
                href="/j-curve"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
              >
                See the productivity J-curve
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4.5 2.5L8 6L4.5 9.5" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
