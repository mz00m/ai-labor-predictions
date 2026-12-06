"use client";

import { useState, useCallback, useMemo, useEffect, useRef, type ReactNode } from "react";
import { JOB_PROFILES, JobProfile, calculateJobExposure, calculateCrossoverYear } from "@/data/job-tasks";
import type { TaskCategory } from "@/data/task-categories";
import TaskBreakdownChart from "./TaskBreakdownChart";
import TaskSliders from "./TaskSliders";
import ComputeCostChart from "./ComputeCostChart";
import AutomationTimeline from "./AutomationTimeline";
import FocusRecommendations from "./FocusRecommendations";
import ComputeBenchmarks from "./ComputeBenchmarks";
import DurableSkillsSection from "./DurableSkillsSection";
import IndustrySpeedSlider from "./IndustrySpeedSlider";
import MethodologySection from "./MethodologySection";
import ExposureParticles from "./ExposureParticles";
import { INDUSTRY_ADOPTION_SPEED } from "@/data/industry-adoption-speed";
import Link from "next/link";
import { useCountUp } from "@/hooks/useCountUp";
import { taskJourney } from "@/lib/task-journey";
import DimensionSummary, { type DimensionScoreData, workerSummary } from "./DimensionSummary";
import ShareBar from "./ShareBar";

export type DimensionScoresMap = Record<string, DimensionScoreData>;

const DEFAULT_CATEGORY_STYLE = {
  bg: "rgba(92,97,246,0.03)",
  border: "rgba(0,0,0,0.08)",
  text: "#6b7280",
  accent: "#5C61F6",
};

type Tab = "breakdown" | "timeline" | "costs" | "benchmarks";

function ExposureTooltip({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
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
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-[280px] p-3 rounded-lg bg-[var(--foreground)] text-[var(--background)] text-sm leading-relaxed shadow-xl pointer-events-auto">
          <p className="font-semibold mb-1">Economic Exposure Score (0–100)</p>
          <p className="opacity-80">
            Measures how much of this role&apos;s economic value is vulnerable to AI automation, based on each task&apos;s time share, current AI capability, and how soon compute costs undercut the human wage rate.
          </p>
          <p className="opacity-60 mt-1.5 text-xs">Higher = more tasks approaching cost crossover sooner.</p>
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-[var(--foreground)]" />
        </div>
      )}
    </div>
  );
}

interface JobTaskVisualizerProps {
  initialJobId?: string;
  dimensionScores: DimensionScoresMap;
}

const HIDDEN_CATEGORIES: string[] = [];

/**
 * BLS OEWS May 2025 national employment (thousands) for each profiled occupation,
 * summed across the SOC codes each profile maps to. OEWS excludes the self-employed.
 * Not remapped (no clean SOC match, values kept): data-analyst, therapist,
 * product-manager, chef-line-cook, operations-manager, warehouse-worker,
 * chief-of-staff, hotel-housekeeper. Where two profiles share one SOC code, the
 * count sits on one profile and the other is 0, so coverage counts it once:
 * 31-1120 on home-health-aide (personal-care-aide = 0); 41-1011 on
 * retail-supervisor (retail-store-manager = 0).
 * Denominator: OEWS May 2025 all-occupations total, 155.5M.
 */
const EMPLOYMENT_THOUSANDS: Record<string, number> = {
  "retail-salesperson": 3898, "fast-food-worker": 3854, "home-health-aide": 4306,
  "cashier": 3089, "general-operations-manager": 3503, "registered-nurse": 3380,
  "office-clerk": 2465, "customer-service-rep": 2596, "waiter-waitress": 2271,
  "laborer-material-mover": 2950, "stocker-order-filler": 2834,
  "administrative-assistant": 1707, "janitor-custodian": 2210,
  "truck-driver": 2062, "software-developer": 1688, "bookkeeper": 1374,
  "accountant": 1450, "assembler-fabricator": 1405, "teacher-k12": 3074,
  "nursing-assistant": 1449, "construction-laborer": 1097, "maid-housekeeper": 861,
  "teaching-assistant": 1420, "landscaping-worker": 953, "retail-store-manager": 0,
  "restaurant-manager": 238, "food-service-supervisor": 1223,
  "warehouse-worker": 1200, "security-guard": 1283, "delivery-driver": 983,
  "carpenter": 670, "childcare-worker": 519, "personal-care-aide": 0,
  "medical-assistant": 818, "hairdresser-barber": 321, "bus-driver": 562,
  "electrician": 757, "plumber": 466, "hvac-technician": 410,
  "automotive-mechanic": 705, "maintenance-repair-worker": 1530,
  "dental-hygienist": 223, "receptionist": 910, "sales-representative": 1523,
  "lawyer": 754, "physician": 175, "pharmacist": 322, "dentist": 124,
  "financial-analyst": 362, "marketing-manager": 395, "hr-specialist": 912,
  "project-manager": 1067, "data-analyst": 500, "executive-assistant": 460,
  "graphic-designer": 198, "operations-manager": 400, "it-manager": 671,
  "product-manager": 400, "management-analyst": 898,
  "loan-officer": 274, "insurance-agent": 479, "real-estate-agent": 193,
  "paralegal": 393, "social-worker": 776, "therapist": 350,
  "college-professor": 1371, "school-counselor": 353,
  "hotel-front-desk": 261, "chef-line-cook": 1300, "police-officer": 671,
  "supply-chain-analyst": 251, "copywriter": 48, "video-editor": 26,
  "pr-specialist": 283, "technical-writer": 46, "merch-buyer": 491,
  "journalist": 39, "ux-designer": 113, "construction-manager": 380,
  "translator-interpreter": 52, "radiologist": 27, "compliance-officer": 417,
  "claims-adjuster": 324, "architect": 107, "tax-preparer": 76,
  "research-scientist": 172, "photographer": 52, "civil-engineer": 368,
  "bank-teller": 329, "retail-supervisor": 1122,
  "licensed-practical-nurse": 648, "industrial-machinery-mechanic": 440,
  "pharmacy-technician": 472, "welder": 416, "preschool-teacher": 479,
  "substance-abuse-counselor": 492, "firefighter": 346, "emt-paramedic": 281,
  "genetic-counselor": 4, "veterinary-technician": 129, "chief-of-staff": 50,
  "cook-restaurant": 1410, "food-prep-worker": 894, "production-supervisor": 673,
  "packer-packager": 560, "bartender": 756, "forklift-operator": 774,
  "inspector-tester-sorter": 597, "hotel-housekeeper": 600, "dining-attendant": 543,
  "shipping-receiving-clerk": 817, "systems-analyst": 520, "billing-clerk": 404,
  "dishwasher": 477,
};
const TOTAL_US_EMPLOYMENT = 155496; // thousands, OEWS May 2025 all occupations
const coveredEmployment = JOB_PROFILES.reduce(
  (sum, job) => sum + (EMPLOYMENT_THOUSANDS[job.id] ?? 0), 0
);
const coveragePct = Math.round((coveredEmployment / TOTAL_US_EMPLOYMENT) * 100);

export default function JobTaskVisualizer({ initialJobId, dimensionScores }: JobTaskVisualizerProps) {
  const [selectedJobId, setSelectedJobId] = useState<string>(() => {
    if (initialJobId && JOB_PROFILES.find((j) => j.id === initialJobId)) {
      return initialJobId;
    }
    return "";
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [adjustedShares, setAdjustedShares] = useState<Record<string, number>>(() => {
    if (initialJobId) {
      const job = JOB_PROFILES.find((j) => j.id === initialJobId);
      if (job) {
        const shares: Record<string, number> = {};
        job.tasks.forEach((t) => (shares[t.id] = t.timeShare));
        return shares;
      }
    }
    return {};
  });
  const [activeTab, setActiveTab] = useState<Tab>("breakdown");
  const [industrySpeedMultiplier, setIndustrySpeedMultiplier] = useState<number>(() => {
    if (initialJobId) {
      const job = JOB_PROFILES.find((j) => j.id === initialJobId);
      if (job) return INDUSTRY_ADOPTION_SPEED[job.category]?.multiplier ?? 1.0;
    }
    return 1.0;
  });

  const selectedJob = useMemo(
    () => JOB_PROFILES.find((j) => j.id === selectedJobId) ?? null,
    [selectedJobId]
  );

  const filteredJobs = useMemo(() => {
    if (!searchQuery.trim()) return JOB_PROFILES;
    const q = searchQuery.toLowerCase();
    return JOB_PROFILES.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  useEffect(() => {
    const finish = () => taskJourney.finish("left_without_opening");
    window.addEventListener("pagehide", finish);
    return () => {
      window.removeEventListener("pagehide", finish);
      finish();
    };
  }, []);

  useEffect(() => {
    if (selectedJob) taskJourney.finish("job_opened");
  }, [selectedJob]);

  const handleSelectJob = useCallback((job: JobProfile) => {
    setSelectedJobId(job.id);
    setSearchQuery("");
    // Initialize sliders with default shares
    const shares: Record<string, number> = {};
    job.tasks.forEach((t) => (shares[t.id] = t.timeShare));
    setAdjustedShares(shares);
    setIndustrySpeedMultiplier(INDUSTRY_ADOPTION_SPEED[job.category]?.multiplier ?? 1.0);
    setActiveTab("breakdown");
    // Update URL so the page is shareable
    const url = new URL(window.location.href);
    url.searchParams.set("job", job.id);
    window.history.replaceState({}, "", url.toString());
  }, []);

  const handleShareChange = useCallback((taskId: string, value: number) => {
    setAdjustedShares((prev: Record<string, number>) => {
      const clamped = Math.max(0, Math.min(1, value));
      const oldValue = prev[taskId] ?? 0;
      const delta = clamped - oldValue;
      if (delta === 0) return prev;

      // Sum of all OTHER sliders
      const othersSum = Object.entries(prev)
        .filter(([id]) => id !== taskId)
        .reduce((s: number, [, v]) => s + (v as number), 0);

      const next: Record<string, number> = {};

      if (othersSum === 0) {
        // Edge case: all others are zero, just set this one
        for (const [id, v] of Object.entries(prev)) {
          next[id] = id === taskId ? clamped : (v as number);
        }
      } else {
        // Proportionally scale other sliders so total stays at 1.0
        const remainingForOthers = Math.max(0, 1 - clamped);
        const scale = remainingForOthers / othersSum;
        for (const [id, v] of Object.entries(prev)) {
          if (id === taskId) {
            next[id] = clamped;
          } else {
            next[id] = Math.max(0, Math.round((v as number) * scale * 1000) / 1000);
          }
        }
      }
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    if (!selectedJob) return;
    const shares: Record<string, number> = {};
    selectedJob.tasks.forEach((t: { id: string; timeShare: number }) => (shares[t.id] = t.timeShare));
    setAdjustedShares(shares);
  }, [selectedJob]);

  const exposureScoreRaw = useMemo(() => {
    if (!selectedJob) return 0;
    return calculateJobExposure(selectedJob);
  }, [selectedJob]);

  const exposureScore = useCountUp(exposureScoreRaw, 600);

  // Job dimensionality: count unique task categories with >= 10% time share
  // Low-dimensional jobs face higher displacement risk (Gans & Goldfarb 2024)
  const dimensionalityInfo = useMemo(() => {
    if (!selectedJob) return null;
    const categoryShares: Record<string, number> = {};
    for (const task of selectedJob.tasks) {
      const cat = task.category as TaskCategory;
      categoryShares[cat] = (categoryShares[cat] ?? 0) + task.timeShare;
    }
    const effectiveDimensions = Object.values(categoryShares).filter((s) => s >= 0.10).length;
    const totalCategories = Object.keys(categoryShares).length;

    // Phase transition: count categories that have crossed cost parity
    let crossedCategories = 0;
    const categoryCrossed: Record<string, boolean> = {};
    for (const task of selectedJob.tasks) {
      const cat = task.category as TaskCategory;
      if (categoryCrossed[cat] !== undefined) continue;
      const crossover = calculateCrossoverYear(task, selectedJob.medianWagePerHr);
      categoryCrossed[cat] = crossover !== null && crossover <= 2030;
    }
    crossedCategories = Object.values(categoryCrossed).filter(Boolean).length;
    const crossedRatio = totalCategories > 0 ? crossedCategories / totalCategories : 0;

    return { effectiveDimensions, totalCategories, crossedCategories, crossedRatio };
  }, [selectedJob]);

  // Particle burst trigger - fires on job selection
  const [particleTrigger, setParticleTrigger] = useState(0);
  const prevJobRef = useRef<string>("");
  useEffect(() => {
    if (selectedJobId && selectedJobId !== prevJobRef.current) {
      // Small delay to let the count-up animation get close to final value
      const timer = setTimeout(() => setParticleTrigger((n) => n + 1), 650);
      prevJobRef.current = selectedJobId;
      return () => clearTimeout(timer);
    }
  }, [selectedJobId]);

  const tabs: { id: Tab; label: string; question: string }[] = [
    { id: "breakdown", label: "Task Breakdown", question: "Where does your time go, and which tasks are getting cheaper to do with AI?" },
    { id: "timeline", label: "Economic Timeline", question: "When will AI be cheaper than a person for each of your tasks?" },
    { id: "costs", label: "Compute Costs", question: "How fast is AI getting cheaper for your specific tasks?" },
    { id: "benchmarks", label: "Cost Benchmarks", question: "What does AI compute cost today, and how fast are prices dropping?" },
  ];

  return (
    <div>
      {/* Job selector */}
      <div className="mb-8">
        {/* CTA prompt */}
        {!selectedJob && (
          <div className="mb-5 px-5 py-4 rounded-xl bg-[var(--accent)]/[0.07] border border-[var(--accent)]/[0.15] max-w-2xl">
            <p className="text-lg font-semibold text-[var(--foreground)]">
              Pick a job title from the categories below, or search by name:
            </p>
            <p className="text-base text-[var(--muted)] mt-1">
              Each job is broken into its individual tasks so you can see where AI pressure hits first.{" "}
              <a
                href="/task-visualizer/economy"
                className="text-[var(--accent)] hover:underline font-medium"
              >
                Or see the full US economy view &rarr;
              </a>
            </p>
            <p className="text-xs text-[var(--muted)] mt-2 opacity-70">
              {JOB_PROFILES.length}+ occupations covering ~{coveragePct}% of US employment (BLS OEWS May 2025)
            </p>
          </div>
        )}
        {/* Search bar */}
        <div className="relative mb-4">
          <input
            type="text"
            value={selectedJob ? (searchQuery || selectedJob.title) : searchQuery}
            onChange={(e: { target: { value: string } }) => {
              setSearchQuery(e.target.value);
            }}
            onFocus={() => {
              if (selectedJob) setSearchQuery("");
            }}
            placeholder="Search for your job title..."
            className="w-full max-w-lg px-4 py-3 rounded-xl border border-strong text-md text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
          />
          {searchQuery && !selectedJob && filteredJobs.length > 0 && (
            <div className="absolute top-full left-0 right-0 max-w-lg mt-1 bg-white rounded-xl border border-strong shadow-lg max-h-[280px] overflow-y-auto z-30">
              {filteredJobs.map((job: JobProfile) => {
                const colors = DEFAULT_CATEGORY_STYLE;
                return (
                  <button
                    key={job.id}
                    onClick={() => handleSelectJob(job)}
                    className="search-result-item w-full text-left px-4 py-2.5 hover:bg-black/[0.02] flex items-center gap-2"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: colors.accent }}
                    />
                    <span className="text-base font-medium text-[var(--foreground)]">
                      {job.title}
                    </span>
                    <span className="text-xs text-[var(--muted)] ml-auto">
                      ${job.medianWagePerHr}/hr
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {searchQuery && !selectedJob && filteredJobs.length === 0 && (
            <div className="absolute top-full left-0 right-0 max-w-lg mt-1 bg-white rounded-xl border border-strong shadow-lg z-30">
              <p className="text-base text-[var(--muted)] px-4 py-3">
                No matching jobs found.
              </p>
            </div>
          )}
        </div>

        {/* Sector grid - clickable category cards */}
        {!selectedJob && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {Object.entries(
              JOB_PROFILES.reduce<Record<string, typeof JOB_PROFILES>>((acc, job) => {
                if (!HIDDEN_CATEGORIES.includes(job.category)) {
                  (acc[job.category] ??= []).push(job);
                }
                return acc;
              }, {})
            ).sort(([a], [b]) => a.localeCompare(b)).map(([category, catJobs], index) => {
              const jobs = [...catJobs].sort((a, b) => a.title.localeCompare(b.title));
              const hue = (index * 24 + 230) % 360;
              const isExpanded = expandedCategory === category;
              return (
                <div
                  key={category}
                  className={`category-card rounded-lg border ${isExpanded ? "col-span-2 sm:col-span-3 lg:col-span-4" : ""}`}
                  style={{
                    backgroundColor: `hsla(${hue}, 40%, 97%, 1)`,
                    borderColor: isExpanded ? `hsla(${hue}, 30%, 75%, 1)` : `hsla(${hue}, 30%, 88%, 1)`,
                  }}
                >
                  <button
                    onClick={() => setExpandedCategory(isExpanded ? null : category)}
                    className="w-full text-left p-3 flex items-center justify-between gap-2"
                  >
                    <p
                      className="text-xs font-semibold tracking-wide uppercase"
                      style={{ color: `hsla(${hue}, 25%, 40%, 1)` }}
                    >
                      {category}
                      <span className="ml-1.5 text-2xs font-normal normal-case tracking-normal opacity-60">
                        {jobs.length} {jobs.length === 1 ? "role" : "roles"}
                      </span>
                    </p>
                    <svg
                      className={`category-chevron w-3.5 h-3.5 ${isExpanded ? "rotate-180" : ""}`}
                      style={{ color: `hsla(${hue}, 25%, 55%, 1)` }}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {isExpanded && (
                    <div className="px-3 pb-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5">
                      {jobs.map((job) => (
                        <button
                          key={job.id}
                          onClick={() => handleSelectJob(job)}
                          className="job-item text-left text-sm py-1.5 px-2 rounded-md hover:bg-black/[0.05] text-[var(--foreground)]"
                        >
                          {job.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected job view */}
      {selectedJob && (
        <>
          {/* Header with job info */}
          <div className="mb-8">
            <div className="flex flex-wrap items-center justify-between gap-y-2 mb-2">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-heading-sm font-bold text-[var(--foreground)] tracking-tight">
                  {selectedJob.title}
                </h2>
                <button
                onClick={() => {
                  setSelectedJobId("");
                  setSearchQuery("");
                  setAdjustedShares({});
                  const url = new URL(window.location.href);
                  url.searchParams.delete("job");
                  window.history.replaceState({}, "", url.toString());
                }}
                className="text-xs text-[var(--muted)] hover:text-[var(--foreground)] underline"
              >
                Change job
              </button>
              </div>
              <ShareBar jobTitle={selectedJob.title} jobId={selectedJob.id} />
            </div>

            {/* Key stats: exposure score hero + supporting details */}
            <div className="flex flex-wrap items-start gap-6 mt-4 mb-6">
              {/* Exposure score — the hero number */}
              <ExposureTooltip>
                <div className="exposure-score relative inline-flex items-center gap-2.5 px-4 py-3 rounded-xl bg-black/[0.02] border border-card overflow-hidden cursor-help">
                  <ExposureParticles score={exposureScoreRaw} trigger={particleTrigger} />
                  <p
                    className="text-3xl font-bold tracking-tight relative z-10 leading-none"
                    style={{
                      color:
                        exposureScoreRaw > 60
                          ? "#EF4444"
                          : exposureScoreRaw > 35
                            ? "#6366F1"
                            : "#10B981",
                    }}
                  >
                    {exposureScore}
                  </p>
                  <span className="relative z-10 text-sm text-[var(--muted)]">
                    exposure score
                  </span>
                </div>
              </ExposureTooltip>

              {/* Supporting details — quieter, secondary */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-[var(--muted)] pt-2">
                <button
                  onClick={() => setActiveTab("breakdown")}
                  className="hover:text-[var(--foreground)] transition-colors"
                >
                  <span className="font-semibold text-[var(--foreground)]" style={{ fontFamily: "'DM Mono', monospace" }}>
                    {selectedJob.tasks.length}
                  </span>
                  {" "}tasks
                </button>
                <span>
                  <span className="font-semibold text-[var(--foreground)]" style={{ fontFamily: "'DM Mono', monospace" }}>
                    ${selectedJob.medianWagePerHr}
                  </span>
                  /hr
                </span>
                <a
                  href={`https://www.bls.gov/ooh/${selectedJob.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--foreground)] transition-colors inline-flex items-center gap-1"
                >
                  {selectedJob.category}
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className="opacity-40">
                    <path d="M6 3h7v7M13 3L6 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
                {dimensionalityInfo && (
                  <a
                    href="/occupation-exposure#methodology-complementarity"
                    className="hover:text-[var(--foreground)] transition-colors"
                    style={{
                      color:
                        dimensionalityInfo.effectiveDimensions <= 2
                          ? "#DC2626"
                          : dimensionalityInfo.effectiveDimensions <= 4
                            ? "#D97706"
                            : "#059669",
                    }}
                  >
                    <span className="font-semibold" style={{ fontFamily: "'DM Mono', monospace" }}>
                      {dimensionalityInfo.effectiveDimensions}/{dimensionalityInfo.totalCategories}
                    </span>
                    {" "}dimensions
                  </a>
                )}
              </div>
            </div>

            {/* Plain-language AI impact summary */}
            {dimensionScores[selectedJob.id] && (() => {
              const summary = workerSummary(
                dimensionScores[selectedJob.id].scores as Parameters<typeof workerSummary>[0],
                selectedJob.title
              );
              const rc = dimensionScores[selectedJob.id].scores.netRisk > 6
                ? "#DC2626"
                : dimensionScores[selectedJob.id].scores.netRisk > 4
                  ? "#D97706"
                  : "#059669";
              return (
                <div
                  className="px-5 py-4 rounded-xl border max-w-2xl"
                  style={{
                    borderColor: rc + "18",
                    background: rc + "06",
                  }}
                >
                  <p className="text-base font-medium text-[var(--foreground)] leading-snug">
                    {summary.headline}
                  </p>
                  <p className="text-sm text-[var(--muted)] mt-2 leading-relaxed">
                    {summary.context}
                  </p>
                  <p className="text-sm text-[var(--foreground)] mt-2.5 leading-relaxed">
                    <span className="font-semibold">{summary.action.split(".")[0]}.</span>
                    {summary.action.includes(".") && " " + summary.action.split(".").slice(1).join(".").trim()}
                  </p>
                </div>
              );
            })()}
          </div>

          {/* Visual separator */}
          <div className="border-t border-card mb-8" />

          {/* Two-column layout: sliders + main content */}
          <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-10">
            {/* Left: Sliders */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-md font-semibold text-[var(--foreground)]">
                  Your task mix
                </h3>
                <button
                  onClick={handleReset}
                  className="text-xs text-[var(--muted)] hover:text-[var(--foreground)] underline"
                >
                  Reset to defaults
                </button>
              </div>
              <TaskSliders
                tasks={selectedJob.tasks}
                adjustedShares={adjustedShares}
                onShareChange={handleShareChange}
                humanWagePerHr={selectedJob.medianWagePerHr}
              />
              <IndustrySpeedSlider
                category={selectedJob.category}
                value={industrySpeedMultiplier}
                onChange={setIndustrySpeedMultiplier}
              />
              {dimensionScores[selectedJob.id] && (
                <DimensionSummary
                  data={dimensionScores[selectedJob.id]}
                  jobTitle={selectedJob.title}
                />
              )}
            </div>

            {/* Right: Visualizations */}
            <div>
              {/* Tab bar */}
              <div className="flex gap-1.5 mb-6 border-b border-card">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    data-active={activeTab === tab.id}
                    className={`viz-tab text-sm font-medium px-3 py-2 border-b-2 ${
                      activeTab === tab.id
                        ? "border-[var(--accent)] text-[var(--foreground)]"
                        : "border-transparent text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab question */}
              <p className="text-md font-medium text-[var(--foreground)] mb-4 -mt-1">
                {tabs.find((t) => t.id === activeTab)?.question}
              </p>

              {/* Tab content */}
              {activeTab === "breakdown" && (
                <div className="space-y-8">
                  <TaskBreakdownChart
                    tasks={selectedJob.tasks}
                    adjustedShares={adjustedShares}
                    humanWagePerHr={selectedJob.medianWagePerHr}
                  />
                  <FocusRecommendations
                    tasks={selectedJob.tasks}
                    adjustedShares={adjustedShares}
                    humanWagePerHr={selectedJob.medianWagePerHr}
                    industrySpeedMultiplier={industrySpeedMultiplier}
                    adaptiveCapacity={selectedJob.adaptiveCapacity}
                    highVulnerability={selectedJob.highVulnerability}
                  />
                </div>
              )}

              {activeTab === "timeline" && (
                <AutomationTimeline
                  tasks={selectedJob.tasks}
                  adjustedShares={adjustedShares}
                  humanWagePerHr={selectedJob.medianWagePerHr}
                  industrySpeedMultiplier={industrySpeedMultiplier}
                />
              )}

              {activeTab === "costs" && (
                <ComputeCostChart
                  tasks={selectedJob.tasks}
                  adjustedShares={adjustedShares}
                  humanWagePerHr={selectedJob.medianWagePerHr}
                />
              )}

              {activeTab === "benchmarks" && <ComputeBenchmarks />}
            </div>
          </div>

          {/* Bottom share bar */}
          <div className="mt-8 pt-5 border-t border-card flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">
              Know someone in this field? Share this breakdown.
            </p>
            <ShareBar jobTitle={selectedJob.title} jobId={selectedJob.id} />
          </div>
        </>
      )}

      {/* Durable human skills - optimistic closing */}
      <DurableSkillsSection
        selectedJob={selectedJob}
        adjustedShares={adjustedShares}
      />

      {/* Methodology */}
      <MethodologySection />
    </div>
  );
}
