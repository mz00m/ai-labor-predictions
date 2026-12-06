"use client";

import type { SignalMetrics } from "@/lib/signal-types";

interface SignalHeroProps {
  metrics: SignalMetrics;
  dataFetchedAt: string;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export default function SignalHero({ metrics, dataFetchedAt }: SignalHeroProps) {

  return (
    <div className="relative overflow-hidden -mx-6 sm:-mx-10 px-6 sm:px-10 pt-1 pb-2 sm:pt-2 sm:pb-4">
      {/* Background gradient orbs */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-[500px] h-[500px] rounded-full bg-accent/[0.04] blur-3xl" />
        <div className="absolute -bottom-32 right-0 w-[400px] h-[400px] rounded-full bg-accent/[0.03] blur-3xl" />
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.03]"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="signal-grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#signal-grid)" />
        </svg>
      </div>

      <div className="relative">
        <h1
          className="publication-title max-w-4xl"
        >
          Where is AI automation{" "}
          <span className="text-highlight italic">heading?</span>
        </h1>

        <p className="publication-deck mt-4">
          Think of this page like construction permits for AI automation.
          Before a building goes up, permits spike. Before AI replaces tasks
          in an industry, developers start downloading the tools to build
          those systems. We track {metrics.totalToolCount} automation tools
          across {metrics.industries.length} industries.
        </p>
        <p className="mt-3 text-sm text-[var(--muted)]">Tool data checked {formatDate(dataFetchedAt)}</p>
      </div>
    </div>
  );
}
