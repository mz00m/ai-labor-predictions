"use client";

import { useMemo } from "react";
import { JobTask, calculateAdoptionYear } from "@/data/job-tasks";
import { useCountUp } from "@/hooks/useCountUp";
import Link from "next/link";

interface FocusRecommendationsProps {
  tasks: JobTask[];
  adjustedShares: Record<string, number>;
  humanWagePerHr: number;
  industrySpeedMultiplier?: number;
  adaptiveCapacity?: number;
  highVulnerability?: boolean;
}

function getACInterpretation(ac: number): string {
  if (ac >= 0.65) {
    return "Workers in this field tend to have more resources to change jobs.";
  }
  if (ac >= 0.45) {
    return "Workers in this field have an average level of support for changing jobs.";
  }
  return "Workers in this field tend to have fewer resources to change jobs.";
}

export default function FocusRecommendations({
  tasks,
  adjustedShares,
  humanWagePerHr,
  industrySpeedMultiplier = 1.0,
  adaptiveCapacity,
  highVulnerability,
}: FocusRecommendationsProps) {
  type AnalyzedTask = { task: JobTask; share: number; adoption: number | null; yearsLeft: number };
  const { atRisk, augment, invest } = useMemo<{ atRisk: AnalyzedTask[]; augment: AnalyzedTask[]; invest: AnalyzedTask[] }>(() => {
    const analyzed: AnalyzedTask[] = tasks.map((task) => {
      const share = adjustedShares[task.id] ?? task.timeShare;
      const adoption = calculateAdoptionYear(
        { ...task, timeShare: share },
        humanWagePerHr,
        2026,
        industrySpeedMultiplier
      );
      const yearsLeft = adoption ? adoption - 2026 : 20;
      return { task, share, adoption, yearsLeft };
    });

    // At risk: crossover within 3 years and >5% of time
    const atRisk = analyzed
      .filter((a) => a.yearsLeft <= 3 && a.share >= 0.05)
      .sort((a, b) => a.yearsLeft - b.yearsLeft);

    // Augment with AI: medium-term crossover (3-7 years), good AI capability
    const augment = analyzed
      .filter(
        (a) =>
          a.yearsLeft > 3 &&
          a.yearsLeft <= 7 &&
          a.task.aiCapability >= 0.4 &&
          a.share >= 0.05
      )
      .sort((a, b) => b.task.aiCapability - a.task.aiCapability);

    // Keep suggestions distinct when tasks match multiple windows.
    const augmentedIds = new Set(augment.map(({ task }) => task.id));
    const invest = analyzed
      .filter((a) => a.yearsLeft > 5 && a.share >= 0.05 && !augmentedIds.has(a.task.id))
      .sort((a, b) => b.yearsLeft - a.yearsLeft);

    return { atRisk, augment, invest };
  }, [tasks, adjustedShares, humanWagePerHr, industrySpeedMultiplier]);

  const automatedSharePercent = Math.round(
    atRisk.reduce((s: number, a: AnalyzedTask) => s + a.share, 0) * 100
  );

  const animatedPercent = useCountUp(automatedSharePercent, 800);

  return (
    <div className="space-y-5">
      {/* Summary stat */}
      <div className="exposure-score rounded-xl bg-black/[0.02] border border-card p-4">
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold text-signal-negative tracking-tight tabular-nums">
            {animatedPercent}%
          </span>
          <span className="text-base text-[var(--muted)]">
            of your week goes to tasks the model puts within reach by 2029. Each takes at least 5% of your time. This estimate includes the delay you chose.
          </span>
        </div>
      </div>

      {/* O-Ring Focus Effect */}
      {atRisk.length > 0 && invest.length > 0 && (
        <div className="rounded-lg border border-[#6366F1]/20 bg-accent/[0.04] p-3.5">
          <h4 className="text-sm font-semibold text-accent mb-1.5">
            Where could you save time?
          </h4>
          <p className="text-sm text-[var(--muted)] leading-relaxed mb-2">
            Try an approved AI tool for {atRisk[0].task.name}. After checking the result, could you spend more time on {invest[0].task.name}?
          </p>
          <p className="text-sm text-slate-700">
            <a href="https://www.nber.org/papers/w34639" className="underline text-accent-text">Gans and Goldfarb (2026) · O-Ring Automation</a>
          </p>
        </div>
      )}

      {/* At risk */}
      {atRisk.length > 0 && (
        <div>
          <h4 className="text-base font-semibold text-signal-negative mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-signal-negative" />
            Test these tasks first
          </h4>
          <p className="text-sm text-[var(--muted)] mb-2">
            These tasks each take at least 5% of your week.
          </p>
          <div className="space-y-1.5">
            {atRisk.map(({ task, share }: AnalyzedTask) => (
              <div
                key={task.id}
                className="focus-row flex items-center justify-between py-1.5 px-3 rounded-lg bg-black/[0.02]"
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-signal-negative" />
                  <span className="text-sm font-medium">{task.name}</span>
                </div>
                <span className="text-xs text-[var(--muted)]">
                  {Math.round(share * 100)}% of your time
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Augment */}
      {augment.length > 0 && (
        <div>
          <h4 className="text-base font-semibold text-accent mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            Learn to work with AI
          </h4>
          <p className="text-sm text-[var(--muted)] mb-2">
            Use AI for a first pass. Check the result yourself.
          </p>
          <div className="space-y-1.5">
            {augment.map(({ task, share }: AnalyzedTask) => (
              <div
                key={task.id}
                className="focus-row flex items-center justify-between py-1.5 px-3 rounded-lg bg-black/[0.02]"
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-accent" />
                  <span className="text-sm font-medium">{task.name}</span>
                </div>
                <span className="text-xs text-[var(--muted)]">
                  Model rating: {Math.round(task.aiCapability * 10)}/10
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Invest */}
      {invest.length > 0 && (
        <div>
          <h4 className="text-base font-semibold text-[var(--signal-positive-muted)] mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--signal-positive-muted)]" />
            Build skills here
          </h4>
          <p className="text-sm text-[var(--muted)] mb-2">
            In this example, employers would take longer to use AI for these tasks.
          </p>
          <div className="space-y-1.5">
            {invest.map(({ task, share }: AnalyzedTask) => (
              <div
                key={task.id}
                className="focus-row flex items-center justify-between py-1.5 px-3 rounded-lg bg-black/[0.02]"
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[var(--signal-positive-muted)]" />
                  <span className="text-sm font-medium">{task.name}</span>
                </div>
                <span className="text-xs text-[var(--muted)]">
                  Modeled compute: ${task.currentComputeCostPerHr}/hr
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Plan CTA */}
      <div className="rounded-xl border border-accent/20 bg-accent/[0.04] p-4">
        <h4 className="text-base font-semibold text-accent mb-1.5">
          Get a personalized action plan
        </h4>
        <p className="text-sm text-[var(--muted)] leading-relaxed mb-3">
          Get suggestions for your team.
        </p>
        <Link
          href="/assessment"
          className="inline-flex items-center gap-1.5 bg-accent hover:bg-[#4F52D4] text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          Build Your AI Action Plan
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>

      {/* Adaptive Capacity context */}
      {adaptiveCapacity !== undefined && (
        <div className="mt-6 pt-4 border-t border-card">
          <h4 className="text-base font-semibold text-[var(--foreground)] mb-2">
            Adaptability context
          </h4>
          <div className="flex items-center gap-3 mb-2">
            <div
              className="text-heading font-bold tabular-nums"
              style={{
                color: adaptiveCapacity >= 0.65 ? "#10B981" : adaptiveCapacity >= 0.45 ? "#F59E0B" : "#EF4444",
              }}
            >
              {(adaptiveCapacity * 100).toFixed(0)}
            </div>
            <div className="text-sm text-[var(--muted)]">
              <div>Resources to change jobs (0–100)</div>
              <div>JobsData estimate based on <a className="underline" href="https://www.nber.org/papers/w34705">Manning and Aguirre (2026)</a></div>
            </div>
          </div>
          {highVulnerability && (
            <div className="vulnerability-warning bg-signal-negative/[0.06] border border-[#EF4444]/20 rounded-lg px-3 py-2 mb-2">
              <p className="text-xs text-signal-negative font-medium">
                AI could affect many tasks here, and changing jobs may be harder.
              </p>
            </div>
          )}
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            {getACInterpretation(adaptiveCapacity)}
          </p>
        </div>
      )}
    </div>
  );
}
