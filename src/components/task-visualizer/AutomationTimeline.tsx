"use client";

import { useMemo } from "react";
import { JobTask, calculateCrossoverYear, calculateAdoptionYear, DEPLOYMENT_OVERHEAD } from "@/data/job-tasks";

/** Risk color based on crossover year */
function getRiskColor(crossoverYear: number | null): string {
  if (crossoverYear === null) return "#6b7280";
  if (crossoverYear <= 2028) return "#EF4444";
  if (crossoverYear <= 2031) return "#6366F1";
  return "#10B981";
}

interface AutomationTimelineProps {
  tasks: JobTask[];
  adjustedShares: Record<string, number>;
  humanWagePerHr: number;
  industrySpeedMultiplier?: number;
}

export default function AutomationTimeline({
  tasks,
  adjustedShares,
  humanWagePerHr,
  industrySpeedMultiplier = 1.0,
}: AutomationTimelineProps) {
  const timelineData = useMemo(() => {
    return tasks
      .map((task) => {
        const share = adjustedShares[task.id] ?? task.timeShare;
        const crossover = calculateCrossoverYear(
          { ...task, timeShare: share },
          humanWagePerHr
        );
        const adoption = calculateAdoptionYear(
          { ...task, timeShare: share },
          humanWagePerHr,
          2026,
          industrySpeedMultiplier
        );
        return { task, share, crossover, adoption };
      })
      .sort((a, b) => {
        const ya = a.crossover ?? 2050;
        const yb = b.crossover ?? 2050;
        return ya - yb;
      });
  }, [tasks, adjustedShares, humanWagePerHr, industrySpeedMultiplier]);

  const minYear = 2026;
  const maxYear = 2040;
  const range = maxYear - minYear;

  return (
    <div>
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4 text-xs text-[var(--muted)]">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-0.5 bg-accent rounded-full" />
          <span>Modeled cost parity (AI cost below wage)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-0.5 rounded-full" style={{ background: "repeating-linear-gradient(90deg, #6366F1 0, #6366F1 2px, transparent 2px, transparent 5px)" }} />
          <span>Illustrative adoption delay</span>
        </div>
      </div>

      {/* Year axis */}
      <div className="relative mb-2 h-6 ml-[104px] sm:ml-[152px] mr-3">
        {[2026, 2028, 2030, 2032, 2034, 2036, 2038, 2040].map((yr) => (
          <span
            key={yr}
            className="absolute text-2xs text-[var(--muted)] -translate-x-1/2 odd:hidden sm:odd:block first:!block last:!block"
            style={{ left: `${((yr - minYear) / range) * 100}%` }}
          >
            {yr}
          </span>
        ))}
      </div>

      {/* Timeline bars */}
      <div className="space-y-2 relative">
        {/* Vertical gridlines */}
        <div className="absolute inset-0 left-[104px] sm:left-[152px] right-3 pointer-events-none">
          {[2028, 2030, 2032, 2034, 2036, 2038].map((yr) => (
            <div
              key={yr}
              className="absolute top-0 bottom-0 border-l border-dashed border-card"
              style={{ left: `${((yr - minYear) / range) * 100}%` }}
            />
          ))}
        </div>

        {timelineData.map(({ task, share, crossover, adoption }, idx) => {
          const color = getRiskColor(crossover);
          const crossoverYear = crossover ?? maxYear;
          const adoptionYear = adoption ?? maxYear;
          const crossoverPct = Math.min(((crossoverYear - minYear) / range) * 100, 100);
          const adoptionPct = Math.min(((adoptionYear - minYear) / range) * 100, 100);
          const isNow = crossover !== null && crossover <= 2026;
          const isBeyond = crossover === null || crossover > maxYear;
          const dateLabel = crossover === null ? "No crossing modeled" : isBeyond ? "After 2040" :
            adoption !== null && adoption > maxYear ? `${crossoverYear} / after 2040` :
            adoption !== null && adoption !== crossover ? `${crossoverYear} / ${Math.round(adoptionYear)}` : `${crossoverYear}`;

          return (
            <div key={task.id} className="timeline-bar flex items-center gap-3 group relative" style={{ animationDelay: `${idx * 0.08}s` }}>
              <div className="w-[92px] sm:w-[140px] shrink-0 text-right">
                <span className="text-xs font-medium text-[var(--foreground)] truncate block">
                  {task.name}
                </span>
                <span className="text-2xs text-[var(--muted)]">
                  {Math.round(share * 100)}% of time
                </span>
              </div>
              <div className="flex-1 relative h-6 mr-3">
                {/* Solid bar: now → cost parity */}
                <div
                  className="absolute top-1 h-4 rounded-l-full"
                  style={{
                    left: 0,
                    width: `${crossoverPct}%`,
                    backgroundColor: color,
                    opacity: isNow ? 0.4 : 0.7,
                    borderTopRightRadius: isBeyond ? "9999px" : 0,
                    borderBottomRightRadius: isBeyond ? "9999px" : 0,
                  }}
                />
                {/* Striped bar: cost parity → probable adoption (institutional drag zone) */}
                {!isBeyond && adoptionPct > crossoverPct && (
                  <div
                    className="march-stripe absolute top-1 h-4"
                    style={{
                      left: `${crossoverPct}%`,
                      width: `${Math.min(adoptionPct - crossoverPct, 100 - crossoverPct)}%`,
                      background: `repeating-linear-gradient(90deg, ${color}40 0, ${color}40 3px, transparent 3px, transparent 6px)`,
                      backgroundSize: '12px 100%',
                      borderTopRightRadius: "9999px",
                      borderBottomRightRadius: "9999px",
                    }}
                  />
                )}
                {/* Cost parity marker (solid) */}
                {!isBeyond && (
                  <div
                    className="absolute top-0 w-0.5 h-6 rounded-full"
                    style={{
                      left: `${crossoverPct}%`,
                      backgroundColor: color,
                    }}
                  />
                )}
                {/* Adoption marker (dashed) */}
                {!isBeyond && adoption !== null && adoptionPct < 100 && (
                  <div
                    className="absolute top-0 w-0.5 h-6"
                    style={{
                      left: `${adoptionPct}%`,
                      background: `repeating-linear-gradient(180deg, ${color} 0, ${color} 2px, transparent 2px, transparent 5px)`,
                    }}
                  />
                )}
                {/* Labels */}
                <span
                  className="absolute top-0.5 right-1 text-2xs font-semibold text-right bg-white/85 rounded px-1 w-fit ml-auto"
                  style={{
                    color: isBeyond ? "#6b7280" : color,
                  }}
                >
                  {dateLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-[var(--muted)] mt-4">
        Solid bar = time until AI production cost (API + {DEPLOYMENT_OVERHEAD}x deployment
        overhead) falls below the wage assumption. The striped extension is an assumed
        implementation delay, which changes with the industry slider. Neither mark predicts
        actual adoption. The chart ends in 2040, even if a modeled crossover falls later.
      </p>
    </div>
  );
}
