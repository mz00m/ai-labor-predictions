"use client";

import { useState, useRef, useEffect } from "react";
import { dimensions, factors, type ProfileScores } from "@/lib/occupation-profile";
import { WEIGHTS } from "@/lib/scoring-shared";

export interface DimensionScoreData {
  scores: ProfileScores;
  title: string;
  slug: string;
  coverage: number;
}

function scoreColor(value: number, isPressure: boolean): string {
  if (isPressure) {
    return value > 6 ? "#DC2626" : value > 3 ? "#D97706" : "#059669";
  }
  return value > 6 ? "#059669" : value > 3 ? "#D97706" : "#DC2626";
}

/** Explain the highest modeled buffer without treating it as personal evidence. */
export function workerSummary(
  scores: ProfileScores,
  profileTitle: string
): { headline: string; context: string; action: string } {
  const buffers = [
    { value: scores.adaptability * WEIGHTS.adaptability, name: "the ability to switch jobs", action: "Check local job ads for skills you already use." },
    { value: scores.demandElasticity * WEIGHTS.demandElasticity, name: "new customers drawn by lower prices", action: "Would a lower price bring in more orders?" },
    { value: scores.complementarity * WEIGHTS.complementarity, name: "AI helping people do their work", action: "Try AI on a routine task. Include time spent checking its work." },
  ];
  const strongest = [...buffers].sort((a, b) => b.value - a.value)[0];
  return {
    headline: `National score for ${profileTitle} · ${scores.netRisk100}/100`,
    context: `The biggest factor lowering this score is ${strongest.name}. The national score stays fixed.`,
    action: strongest.action,
  };
}

function Tooltip({
  tip,
  link,
  children,
}: {
  tip: string;
  link?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <div className="relative inline-flex" ref={ref}>
      <div
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={() => setOpen((v) => !v)}
        className="cursor-help"
      >
        {children}
      </div>
      {open && (
        <div className="absolute z-50 bottom-full left-0 mb-1.5 w-[240px] p-2.5 rounded-lg bg-[var(--foreground)] text-[var(--background)] text-xs leading-relaxed shadow-xl">
          <p className="opacity-90">{tip}</p>
          {link && (
            <a
              href={link}
              className="inline-block mt-1.5 text-2xs font-medium opacity-70 hover:opacity-100 underline"
            >
              Learn more
            </a>
          )}
          <div className="absolute top-full left-4 w-0 h-0 border-l-[5px] border-r-[5px] border-t-[5px] border-l-transparent border-r-transparent border-t-[var(--foreground)]" />
        </div>
      )}
    </div>
  );
}

export default function DimensionSummary({ data }: { data: DimensionScoreData }) {
  const { scores, title, slug, coverage } = data;
  return (
    <div id="dimension-summary" className="mt-5 pt-5 border-t border-card">
      <h4 className="text-base font-semibold text-[var(--foreground)] mb-2">National comparison</h4>
      <a className="text-[var(--accent-text)] underline" href={`/occupation-exposure/${slug}`}>
        {title}
      </a>
      <p className="text-base font-bold mt-2">{scores.netRisk100}/100 · Automation pressure</p>
      <p className="text-sm text-[var(--muted)] mt-2 mb-4">
        Higher scores mean more pressure to automate.
        {coverage < 1 && ` Activity data cover about ${Math.round(100 * coverage)}% of jobs in this profile.`}
      </p>

      {/* 5 dimension bars with tooltips */}
      <div className="space-y-2.5">
        {factors.map((dim) => {
          const meta = dimensions[dim];
          const value = scores[dim];
          const pct = (value / 10) * 100;
          const color = scoreColor(value, meta.isPressure);

          return (
            <div key={dim}>
              <div className="flex items-center justify-between mb-0.5">
                <Tooltip tip={meta.description} link={`/occupation-exposure#methodology-${meta.anchor}`}>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-medium text-[var(--foreground)]">
                      {meta.shortLabel}
                    </span>
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="text-[var(--muted)] opacity-40"
                    >
                      <circle
                        cx="8"
                        cy="8"
                        r="7"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M8 7v4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <circle cx="8" cy="5" r="0.75" fill="currentColor" />
                    </svg>
                    <span className="text-3xs uppercase tracking-wider text-[var(--muted)] opacity-60">
                      {meta.isPressure ? "pressure" : "buffer"}
                    </span>
                  </div>
                </Tooltip>
                <span
                  className="text-xs font-bold"
                  style={{ fontFamily: "'DM Mono', monospace", color }}
                >
                  {value.toFixed(1)}/10
                </span>
              </div>
              <div className="h-1.5 bg-black/[0.04] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, background: color }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Link to full analysis */}
      <div className="mt-3 flex items-center justify-between">
        <p className="text-3xs text-[var(--muted)] opacity-60">
          Pressure raises the score. A buffer lowers it.
        </p>
        <a
          href="/occupation-exposure#methodology"
          className="text-2xs text-[var(--accent-text)] hover:underline whitespace-nowrap ml-2"
        >
          Full methodology
        </a>
      </div>
    </div>
  );
}
