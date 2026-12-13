"use client";

import { useMemo, useState } from "react";
import { summarizeTaskMix } from "./task-mix";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  TooltipProps,
} from "recharts";
import {
  JobTask,
  DEPLOYMENT_OVERHEAD,
  generateCostTrajectory,
  getTaskTokenCost,
  MODEL_PRICING,
} from "@/data/job-tasks";

interface ComputeCostChartProps {
  tasks: JobTask[];
  adjustedShares: Record<string, number>;
  humanWagePerHr: number;
}

/** Distinct multi-hue palette so each task line is easy to tell apart */
const LINE_COLORS = [
  "#6366F1", // indigo
  "#F59E0B", // amber
  "#10B981", // emerald
  "#EF4444", // red
  "#8B5CF6", // violet
  "#06B6D4", // cyan
  "#F97316", // orange
  "#EC4899", // pink
];

function CustomTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-lg border border-strong shadow-lg p-3 max-w-[260px]">
      <p className="text-sm font-semibold text-[var(--foreground)] mb-2">{label}</p>
      {payload
        .filter((p) => p.value !== undefined && p.dataKey !== "humanCost")
        .map((p) => {
          const val = typeof p.value === "number" ? p.value : 0;
          return (
            <div key={p.dataKey} className="flex justify-between text-xs mb-0.5">
              <span style={{ color: p.color }}>{String(p.name)}</span>
              <span className="font-medium ml-3">
                {val < .01 ? "<$0.01" : "$" + val.toFixed(2)}/hr
              </span>
            </div>
          );
        })}
      {payload.find((p) => p.dataKey === "humanCost") && (
        <div className="flex justify-between text-xs mt-1 pt-1 border-t border-card">
          <span className="text-[var(--muted)]">Assumed pay</span>
          <span className="font-medium">
            ${payload.find((p) => p.dataKey === "humanCost")?.value?.toFixed(0)}/hr
          </span>
        </div>
      )}
    </div>
  );
}

function WeekCost({ tasks, adjustedShares, humanWagePerHr }: ComputeCostChartProps) {
  const { raw, withOverhead } = summarizeTaskMix(tasks, adjustedShares);
  return (
    <section className="mt-4 py-4 border-y border-card">
      <h4 className="font-semibold text-lg">One hour of your workweek in 2026</h4>
      <dl className="mt-3 grid gap-3 grid-cols-2 sm:grid-cols-3">
        {[
          ["AI cost assumption", raw],
          ["With setup and review", withOverhead],
          ["Assumed pay", humanWagePerHr],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col justify-between">
            <dt className="text-sm text-slate-600">{label}</dt>
            <dd className="font-semibold text-2xl tabular-nums">${Number(value).toFixed(2)}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-slate-700 mt-3">
        We average the starting costs of all tasks using your time estimates, then multiply by {DEPLOYMENT_OVERHEAD} for setup and review. Hiding a line above leaves this average unchanged.
      </p>
    </section>
  );
}

export default function ComputeCostChart({
  tasks,
  adjustedShares,
  humanWagePerHr,
}: ComputeCostChartProps) {
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(
    () => new Set(tasks.slice(0, 3).map((t) => t.id))
  );

  // Each line represents an hour of this task. The time mix only changes
  // the average below, so dragging a slider need not recompute every line.
  const chartData = useMemo(() => {
    const data: Record<string, number | string>[] = Array.from({ length: 11 }, (_, index) => ({
      year: String(2026 + index), humanCost: humanWagePerHr,
    }));
    for (const task of tasks) {
      if (!selectedTasks.has(task.id)) continue;
      generateCostTrajectory(task, humanWagePerHr).forEach(({ computeCost }, index) => {
        data[index][task.id] = computeCost;
      });
    }
    return data;
  }, [tasks, humanWagePerHr, selectedTasks]);

  // Compute Y-axis domain to ensure both wage and all task lines are visible
  const yDomain = useMemo(() => {
    let minVal = humanWagePerHr;
    let maxVal = humanWagePerHr;
    for (const point of chartData) {
      for (const [key, val] of Object.entries(point)) {
        if (key === "year" || key === "humanCost") continue;
        if (typeof val === "number" && val > 0) {
          minVal = Math.min(minVal, val);
          maxVal = Math.max(maxVal, val);
        }
      }
    }
    // Add padding: go 2x below min and 2x above max for log scale
    return [minVal / 3, maxVal * 2];
  }, [chartData, humanWagePerHr]);

  const toggleTask = (id: string) => {
    setSelectedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        if (next.size > 1) next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Assign colors by selection order, not category
  const selectedTasksList = tasks.filter((t) => selectedTasks.has(t.id));

  return (
    <div>
      {/* Explanation */}
      <div className="rounded-lg bg-black/[0.02] border border-card p-3 mb-5">
        <p className="text-sm text-[var(--foreground)] leading-relaxed">
          Choose tasks to compare. Each line shows our estimated AI cost per hour of that task, including setup and review. The dashed line shows the assumed hourly wage.
        </p>
      </div>

      {/* Task selector pills - neutral styling */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {tasks.map((task, i) => {
          const isSelected = selectedTasks.has(task.id);
          const color = LINE_COLORS[i % LINE_COLORS.length];
          return (
            <button
              key={task.id}
              onClick={() => toggleTask(task.id)}
              aria-pressed={isSelected}
              className="task-pill text-sm font-medium px-2.5 py-2 rounded-full border"
              style={{
                borderColor: isSelected ? color : "rgba(0,0,0,0.08)",
                backgroundColor: isSelected ? `${color}12` : "transparent",
                color: isSelected ? "#1f2937" : "#475569",
              }}
            >
              {isSelected && <span aria-hidden="true" className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: color }} />}
              {task.name}
            </button>
          );
        })}
      </div>

      <div className="h-[360px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
            <XAxis
              dataKey="year"
              tick={{ fontSize: 11, fill: "#6b7280" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#6b7280" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => v >= 1000 ? `$${(v / 1000).toFixed(0)}K` : `$${v}`}
              scale="log"
              domain={yDomain}
              allowDataOverflow
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={humanWagePerHr}
              stroke="#EF4444"
              strokeDasharray="6 3"
              strokeWidth={2}
              label={{
                value: `Assumed pay: $${humanWagePerHr}/hr`,
                position: "insideTopRight",
                fill: "#EF4444",
                fontSize: 11,
                fontWeight: 600,
              }}
            />
            {selectedTasksList.map((task, i) => (
              <Line
                key={task.id}
                type="monotone"
                dataKey={task.id}
                name={task.name}
                stroke={LINE_COLORS[tasks.indexOf(task) % LINE_COLORS.length]}
                strokeWidth={2}
                dot={false}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-xs text-[var(--muted)] mt-3">
        Equal steps on the vertical axis represent equal ratios. The model holds pay fixed and assumes each task’s cost falls by the same percentage every year.
      </p>

      <WeekCost tasks={tasks} adjustedShares={adjustedShares} humanWagePerHr={humanWagePerHr} />
      <details className="mt-3">
        <summary className="cursor-pointer text-accent-text py-2 font-semibold">Task costs and annual declines</summary>
        <div role="region" aria-label="Task cost assumptions" tabIndex={0} className="overflow-x-auto">
          <table className="w-full text-sm text-right tabular-nums">
            <caption className="text-left py-2">JobsData estimates per hour, including setup and review</caption>
            <thead><tr><th className="text-left">Task</th><th>2026</th><th>Annual decline</th><th>2036</th></tr></thead>
            <tbody>{selectedTasksList.map(task => (
              <tr key={task.id} className="border-t border-card">
                <th className="text-left font-medium py-2 pr-2">{task.name}</th>
                <td>${Number(chartData[0][task.id]).toFixed(2)}</td>
                <td>{Number((task.costDeclineRate * 100).toFixed(1))}%</td>
                <td>{Number(chartData[10][task.id]) < .01 ? "<$0.01" : "$" + Number(chartData[10][task.id]).toFixed(2)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </details>
      <details className="mt-3">
        <summary className="cursor-pointer text-accent-text py-2 font-semibold">A separate example using model fees</summary>
        <p className="text-sm text-slate-700 mb-3">
          Suppose we pay for each token a model reads or writes. These sample fees cover model calls and retries only. The chart and timeline use the task estimates above.
        </p>
        <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Illustrative token costs">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-card">
                <th className="text-left py-1.5 pr-2 text-[var(--foreground)] font-semibold">Task</th>
                <th className="text-right py-1.5 px-2 text-[var(--foreground)] font-semibold">Model tier</th>
                <th className="text-right py-1.5 px-2 text-[var(--foreground)] font-semibold">In tokens</th>
                <th className="text-right py-1.5 px-2 text-[var(--foreground)] font-semibold">Out tokens</th>
                <th className="text-right py-1.5 px-2 text-[var(--foreground)] font-semibold">Calls/hr</th>
                <th className="text-right py-1.5 px-2 text-[var(--foreground)] font-semibold">$/call</th>
                <th className="text-right py-1.5 px-2 text-[var(--foreground)] font-semibold">Overhead</th>
                <th className="text-right py-1.5 pl-2 text-[var(--foreground)] font-semibold">Raw $/hr</th>
              </tr>
            </thead>
            <tbody className="text-[var(--muted)]">
              {selectedTasksList.map((task, i) => {
                const { costPerHour, profile, costPerCall } = getTaskTokenCost(task);
                const tierLabel = MODEL_PRICING[profile.modelTier].label.split(" ")[0];
                const lineColor = LINE_COLORS[tasks.indexOf(task) % LINE_COLORS.length];
                return (
                  <tr key={task.id} className="border-b border-black/[0.03]">
                    <td className="py-1.5 pr-2 font-medium text-slate-800" style={{ borderLeft: "3px solid " + lineColor, paddingLeft: 6 }}>
                      {task.name}
                    </td>
                    <td className="text-right py-1.5 px-2">{tierLabel}</td>
                    <td className="text-right py-1.5 px-2 tabular-nums">
                      {profile.inputTokensPerCall.toLocaleString("en-US")}
                    </td>
                    <td className="text-right py-1.5 px-2 tabular-nums">
                      {profile.outputTokensPerCall.toLocaleString("en-US")}
                    </td>
                    <td className="text-right py-1.5 px-2 tabular-nums">{profile.callsPerHumanHour}</td>
                    <td className="text-right py-1.5 px-2 tabular-nums">${costPerCall < 0.01 ? costPerCall.toFixed(4) : costPerCall.toFixed(3)}</td>
                    <td className="text-right py-1.5 px-2 tabular-nums">{profile.overheadMultiplier}x</td>
                    <td className="text-right py-1.5 pl-2 tabular-nums font-medium text-[var(--foreground)]">
                      ${costPerHour < 1 ? costPerHour.toFixed(3) : costPerHour.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-slate-700 mt-3">
          Assumed prices per million input and output tokens, respectively
        </p>
        <ul className="text-sm text-slate-700">
          {Object.values(MODEL_PRICING).map(tier => (
            <li key={tier.label}>{tier.label} · ${tier.inputPer1M} in, ${tier.outputPer1M} out</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
