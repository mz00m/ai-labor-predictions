"use client";

import { useState, useEffect, Fragment, type JSX } from "react";
import type { SignalMetrics } from "@/lib/signal-types";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface AutomationExplainerProps {
  metrics: SignalMetrics;
}

interface StepConfig {
  id: string;
  label: string;
  icon: JSX.Element;
  statLabel?: string | JSX.Element;
  description: string;
  color: string;
}

/* ------------------------------------------------------------------ */
/*  Icons (inline SVG, 20x20, stroke-based)                           */
/* ------------------------------------------------------------------ */

const DownloadIcon = (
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
    <path d="M10 3v10m0 0l-3-3m3 3l3-3" />
    <path d="M3 14v2a1 1 0 001 1h12a1 1 0 001-1v-2" />
  </svg>
);

const CogIcon = (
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
    <circle cx="10" cy="10" r="3" />
    <path d="M10 1v2m0 14v2M1 10h2m14 0h2m-2.64-6.36l-1.42 1.42M5.06 14.94l-1.42 1.42m0-12.72l1.42 1.42m9.88 9.88l1.42 1.42" />
  </svg>
);

const TrendUpIcon = (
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
    <polyline points="3 15 8 9 12 12 17 5" />
    <polyline points="13 5 17 5 17 9" />
  </svg>
);

const PeopleIcon = (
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
    <circle cx="7" cy="7" r="2.5" />
    <path d="M2 17v-1a4 4 0 014-4h2a4 4 0 014 4v1" />
    <circle cx="14" cy="8" r="2" />
    <path d="M14 12.5a3.5 3.5 0 013.5 3.5v1" />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Step configuration                                                 */
/* ------------------------------------------------------------------ */

function getSteps(metrics: SignalMetrics): StepConfig[] {
  return [
    {
      id: "tools",
      label: "Package downloads",
      icon: DownloadIcon,
      statLabel: `${metrics.totalToolCount} tools tracked`,
      description: "Registry requests, including automated installs",
      color: "#5C61F6",
    },
    {
      id: "tasks",
      label: "Task Automation",
      icon: CogIcon,
      description: "Tools automate specific tasks within jobs",
      color: "#d97706",
    },
    {
      id: "productivity",
      label: "Productivity",
      icon: TrendUpIcon,
      description: "The same work might take less time",
      color: "#16a34a",
    },
    {
      id: "jobs",
      label: "Firm Response",
      icon: PeopleIcon,
      statLabel: (
        <span
          className="flex items-center gap-1 justify-center flex-wrap underline-offset-2 hover:underline decoration-[var(--muted)]"
          onClick={(e) => {
            e.stopPropagation();
            document.getElementById("productivity-paths")?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <span className="flex items-center gap-0.5" style={{ color: "#dc2626" }}>
            <span className="text-base leading-none" style={{ opacity: 0.6 }}>▼</span> Reduce
          </span>
          <span className="text-[var(--muted)]">/</span>
          <span style={{ color: "#5C61F6" }}>Amplify</span>
          <span className="text-[var(--muted)]">/</span>
          <span className="flex items-center gap-0.5" style={{ color: "#16a34a" }}>
            <span className="text-base leading-none" style={{ opacity: 0.6 }}>▲</span>
            Expand
          </span>
        </span>
      ),
      description: "Firms reduce jobs, amplify output, or expand offerings",
      color: "#dc2626",
    },
  ];
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function StepNode({ step }: { step: StepConfig }) {
  return (
    <div className="flex-1 flex flex-col items-center text-center px-2 sm:px-3 py-3 min-w-0">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center mb-2"
        style={{ backgroundColor: step.color + "1a", color: step.color }}
      >
        {step.icon}
      </div>
      <p
        className="text-xs font-bold uppercase tracking-[0.06em] mb-1"
        style={{ color: step.color }}
      >
        {step.label}
      </p>
      {step.statLabel && (
        <p className="text-base font-mono font-medium stat-number text-[var(--foreground)] mb-1">
          {step.statLabel}
        </p>
      )}
      <p className="text-xs text-[var(--muted)] leading-snug max-w-[180px]">
        {step.description}
      </p>
    </div>
  );
}

function Connector({ isDashed, label }: { isDashed?: boolean; label?: string }) {
  const lineColor = isDashed ? "#9ca3af" : "#d1d5db";
  return (
    <>
      {/* Desktop: horizontal arrow */}
      <div
        className="hidden sm:flex flex-col items-center justify-center shrink-0 relative"
        style={{ width: "48px" }}
      >
        {label && (
          <span className="text-3xs font-bold uppercase tracking-wider text-[var(--muted)] mb-1">
            {label}
          </span>
        )}
        <div className="w-full flex items-center">
          <div
            className={`flex-1 h-0 ${isDashed ? "connector-lag" : ""}`}
            style={{
              borderTop: isDashed
                ? `2px dashed ${lineColor}`
                : `2px solid ${lineColor}`,
            }}
          />
          <svg
            width="6"
            height="8"
            viewBox="0 0 6 8"
            className="shrink-0 -ml-px"
            fill={lineColor}
            aria-hidden="true"
          >
            <path d="M0 0L6 4L0 8Z" />
          </svg>
        </div>
      </div>
      {/* Mobile: vertical arrow */}
      <div className="flex sm:hidden flex-col items-center py-0.5">
        {label && (
          <span className="text-3xs font-bold uppercase tracking-wider text-[var(--muted)] mb-0.5">
            {label}
          </span>
        )}
        <div className="flex flex-col items-center">
          <div
            className="w-0 h-4"
            style={{
              borderLeft: isDashed
                ? `2px dashed ${lineColor}`
                : `2px solid ${lineColor}`,
            }}
          />
          <svg
            width="8"
            height="6"
            viewBox="0 0 8 6"
            className="shrink-0 -mt-px"
            fill={lineColor}
            aria-hidden="true"
          >
            <path d="M0 0L4 6L8 0Z" />
          </svg>
        </div>
      </div>
    </>
  );
}

function ExpandedContent({ metrics }: { metrics: SignalMetrics }) {
  const sections = [
    {
      color: "#5C61F6",
      title: "Downloads are not adoption",
      content: <p>We track {metrics.totalToolCount} packages across {metrics.industries.length} industries. One person or a build system can download a package many times, and some of these tools have non-AI uses.</p>,
    },
    {
      color: "#d97706",
      title: "A tool can change a task without replacing the job",
      content: <p>A tool might help with document review or transcription. Download totals do not tell us whether anyone used it on the job, how much time it saved, or which tasks still need human judgment.</p>,
    },
    {
      color: "#16a34a",
      title: "Payroll measures a different outcome",
      content: <p>BLS counts employees in the mapped industries, not people using these tools. A download series and a payroll series can move at the same time without one causing the other. These charts do not establish a lag or forecast which industry moves next.</p>,
    },
  ];

  return (
    <div className="pt-5 space-y-5">
      <h3 className="text-xl font-bold text-[var(--foreground)]">
        What the two datasets can tell us
      </h3>
      {sections.map((section) => (
        <div
          key={section.title}
          className="pl-4 border-l-2"
          style={{ borderColor: section.color }}
        >
          <h4 className="text-md font-semibold text-[var(--foreground)] mb-2">
            {section.title}
          </h4>
          <div className="text-base text-[var(--muted)] leading-relaxed space-y-2 [&_code]:font-mono [&_code]:text-sm [&_code]:text-[var(--foreground)] [&_code]:bg-black/[0.04] [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded">
            {section.content}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function AutomationExplainer({
  metrics,
}: AutomationExplainerProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const steps = getSteps(metrics);

  return (
    <section>
      {/* Connector pulse animation for lag arrow */}
      <style>{`
        @keyframes connector-pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
        .connector-lag {
          animation: connector-pulse 2.5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .connector-lag { animation: none; opacity: 1; }
        }
      `}</style>

      <div
        className={`rounded-xl border bg-white ${
          isExpanded ? "border-black/[0.12]" : "border-card"
        }`}
        style={{
          transition: reducedMotion ? "none" : "border-color 150ms ease",
        }}
      >
        {/* Clickable header + flow diagram */}
        <button
          onClick={() => setIsExpanded((prev) => !prev)}
          className="w-full text-left p-4 sm:p-6 cursor-pointer"
          aria-expanded={isExpanded}
        >
          {/* Header row */}
          <div className="flex items-center justify-between mb-2">
            <p className="text-2xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
              From tools to jobs: possible mechanisms
            </p>
            <span className="text-xs text-[var(--accent)] flex items-center gap-1">
              {isExpanded ? "Collapse" : "Learn more"}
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
          </div>

          {/* Flow diagram */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center">
            {steps.map((step, i) => (
              <Fragment key={step.id}>
                <StepNode step={step} />
                {i < steps.length - 1 && (
                  <Connector
                    isDashed={i === 2}
                    label={i === 2 ? "lag" : undefined}
                  />
                )}
              </Fragment>
            ))}
          </div>
        </button>

        {/* Expandable content */}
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
            <div className="px-4 sm:px-6 pb-6">
              <div className="border-t border-card pt-5">
                <ExpandedContent metrics={metrics} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
