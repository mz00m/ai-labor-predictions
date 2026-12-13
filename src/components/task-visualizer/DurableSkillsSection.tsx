"use client";

import { useMemo } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  JobProfile,
  JobTask,
  TASK_CATEGORY_META,
  TaskCategory,
  calculateCrossoverYear,
} from "@/data/job-tasks";
import { useCountUp } from "@/hooks/useCountUp";

interface DurableSkillsSectionProps {
  selectedJob: JobProfile | null;
  adjustedShares: Record<string, number>;
}

/**
 * Categories of durable human skills that remain valuable regardless of AI progress.
 * These map to the task categories where compute cost stays high and AI capability stays low.
 */
const DURABLE_SKILLS = [
  {
    id: "trust-building",
    name: "Building trust",
    description:
      "A doctor earns trust by listening to a patient’s concerns before recommending treatment.",
    categories: ["interpersonal"] as TaskCategory[],
    icon: "handshake",
  },
  {
    id: "physical-presence",
    name: "Hands-on work",
    description:
      "A plumber adjusts to cramped spaces, old pipes and unexpected leaks.",
    categories: ["physical-manual"] as TaskCategory[],
    icon: "hand",
  },
  {
    id: "judgment-ambiguity",
    name: "Making decisions",
    description:
      "A nurse decides which patient needs attention first, even with limited information.",
    categories: ["analysis-decision"] as TaskCategory[],
    icon: "scale",
  },
  {
    id: "creative-vision",
    name: "Creative judgment",
    description:
      "A designer chooses the image that best fits a client’s message.",
    categories: ["creative-generative"] as TaskCategory[],
    icon: "sparkle",
  },
  {
    id: "leadership",
    name: "Leading a team",
    description:
      "A manager helps two coworkers resolve a disagreement about priorities.",
    categories: ["coordination-management", "interpersonal"] as TaskCategory[],
    icon: "people",
  },
  {
    id: "cross-domain",
    name: "Connecting ideas",
    description:
      "An engineer uses customer feedback to decide what to fix first.",
    categories: ["analysis-decision", "interpersonal"] as TaskCategory[],
    icon: "bridge",
  },
];

function SkillIcon({ type }: { type: string }) {
  const svgProps = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (type) {
    case "handshake":
      return (
        <svg {...svgProps}>
          <path d="M20 8H16L12.5 12L9.5 9L4 14" />
          <path d="M14 4L20 4L20 10" />
        </svg>
      );
    case "hand":
      return (
        <svg {...svgProps}>
          <path d="M18 11V6a2 2 0 00-4 0v5" />
          <path d="M14 10V4a2 2 0 00-4 0v6" />
          <path d="M10 10.5V5a2 2 0 00-4 0v9" />
          <path d="M18 11a2 2 0 014 0v3a8 8 0 01-8 8h-2a8 8 0 01-6-2.7" />
        </svg>
      );
    case "scale":
      return (
        <svg {...svgProps}>
          <path d="M12 3v18" />
          <path d="M5 6l7-3 7 3" />
          <path d="M2 12l3-6 3 6a3 3 0 01-6 0z" />
          <path d="M16 12l3-6 3 6a3 3 0 01-6 0z" />
        </svg>
      );
    case "sparkle":
      return (
        <svg {...svgProps}>
          <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
        </svg>
      );
    case "people":
      return (
        <svg {...svgProps}>
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87" />
          <path d="M16 3.13a4 4 0 010 7.75" />
        </svg>
      );
    case "bridge":
      return (
        <svg {...svgProps}>
          <path d="M4 18h16" />
          <path d="M4 18V8" />
          <path d="M20 18V8" />
          <path d="M4 8c0-4 4-5 8-5s8 1 8 5" />
          <path d="M8 18V11" />
          <path d="M12 18V9" />
          <path d="M16 18V11" />
        </svg>
      );
    default:
      return null;
  }
}

function AnimatedPercent({ value }: { value: number }) {
  const animated = useCountUp(value, 800);
  return <>{animated}</>;
}

export default function DurableSkillsSection({
  selectedJob,
  adjustedShares,
}: DurableSkillsSectionProps) {
  // Compute radar chart data based on how durable each category is for the selected job
  const radarData = useMemo(() => {
    if (!selectedJob) return null;

    const catDurability: Record<TaskCategory, { totalShare: number; avgYears: number }> = {} as Record<TaskCategory, { totalShare: number; avgYears: number }>;

    for (const task of selectedJob.tasks) {
      const share = adjustedShares[task.id] ?? task.timeShare;
      const crossover = calculateCrossoverYear(
        { ...task, timeShare: share },
        selectedJob.medianWagePerHr
      );
      const years = crossover ? crossover - 2026 : 15;
      if (!catDurability[task.category]) {
        catDurability[task.category] = { totalShare: 0, avgYears: 0 };
      }
      catDurability[task.category].totalShare += share;
      catDurability[task.category].avgYears += years * share;
    }

    return Object.entries(catDurability)
      .filter(([, v]) => v.totalShare > 0.02)
      .map(([cat, v]) => ({
        category: TASK_CATEGORY_META[cat as TaskCategory].label,
        durability: Math.min(100, Math.round((v.avgYears / v.totalShare) * 10)),
        timeShare: Math.round(v.totalShare * 100),
        fullMark: 100,
      }))
      .sort((a, b) => b.durability - a.durability);
  }, [selectedJob, adjustedShares]);

  // Which durable skills are most relevant to this job?
  const relevantSkills = useMemo(() => {
    if (!selectedJob) return DURABLE_SKILLS;

    const jobCategories = new Set(selectedJob.tasks.map((t) => t.category));
    return DURABLE_SKILLS.filter((skill) =>
      skill.categories.some((cat) => jobCategories.has(cat))
    );
  }, [selectedJob]);

  // Compute the "durable" percentage
  const durablePercent = useMemo(() => {
    if (!selectedJob) return 0;
    return Math.round(
      selectedJob.tasks.reduce((sum, task) => {
        const share = adjustedShares[task.id] ?? task.timeShare;
        const crossover = calculateCrossoverYear(
          { ...task, timeShare: share },
          selectedJob.medianWagePerHr
        );
        const years = crossover ? crossover - 2026 : 15;
        return sum + (years >= 5 ? share : 0);
      }, 0) * 100
    );
  }, [selectedJob, adjustedShares]);

  return (
    <div className="mt-12 pt-8 border-t border-card">
      <div className="mb-8">
        <h3 className="text-heading-sm font-bold text-[var(--foreground)] tracking-tight mb-2">
          Skills to practice
        </h3>
      </div>

      {/* Hero stat + radar chart side by side when job selected */}
      {selectedJob && radarData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="stat-card-enter rounded-xl bg-black/[0.02] border border-card p-6">
            <p className="text-4xl font-bold text-[var(--signal-positive-muted)] tracking-tight leading-none tabular-nums">
              <AnimatedPercent value={durablePercent} />%
            </p>
            <p className="text-md text-[var(--foreground)] font-medium mt-2">
              of your week goes to tasks where AI would still cost more through 2030.
            </p>
            <p className="text-sm text-[var(--muted)] mt-2">
              This estimate compares the cost of AI with hourly pay.
            </p>
          </div>

          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                <PolarGrid stroke="rgba(0,0,0,0.06)" />
                <PolarAngleAxis
                  dataKey="category"
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                />
                <Tooltip
                  content={({ payload }) => {
                    if (!payload?.[0]) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="bg-white rounded-lg border border-strong shadow-lg p-2">
                        <p className="text-sm font-medium">{d.category}</p>
                        <p className="text-xs text-[var(--muted)]">
                          {d.timeShare}% of your time · durability: {d.durability}/100
                        </p>
                      </div>
                    );
                  }}
                />
                <Radar
                  dataKey="durability"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Durable skill cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {relevantSkills.map((skill, i) => (
          <div
            key={skill.id}
            className="skill-card stagger-enter rounded-xl border border-card p-4"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="skill-icon text-[var(--signal-positive-muted)]">
                <SkillIcon type={skill.icon} />
              </div>
              <h4 className="text-base font-semibold text-[var(--foreground)]">
                {skill.name}
              </h4>
            </div>
            <p className="text-sm text-[var(--muted)] leading-relaxed">
              {skill.description}
            </p>
          </div>
        ))}
      </div>


    </div>
  );
}
