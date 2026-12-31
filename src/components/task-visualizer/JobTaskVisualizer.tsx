"use client";

import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { JOB_PROFILES, JobProfile, calculateJobExposure } from "@/data/job-tasks";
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
import ReaderFeedback from "@/components/ReaderFeedback";
import { rebalanceTaskMix, summarizeTaskMix } from "./task-mix";

export type DimensionScoresMap = Record<string, DimensionScoreData>;

const DEFAULT_CATEGORY_STYLE = {
  bg: "rgba(92,97,246,0.03)",
  border: "rgba(0,0,0,0.08)",
  text: "#6b7280",
  accent: "#5C61F6",
};

type Tab = "breakdown" | "timeline" | "costs" | "benchmarks";

interface JobTaskVisualizerProps {
  initialJobId?: string;
  dimensionScores: DimensionScoresMap;
  handbook: Record<string, { title: string; url: string }>;
}

const HIDDEN_CATEGORIES: string[] = [];

export default function JobTaskVisualizer({ initialJobId, dimensionScores, handbook }: JobTaskVisualizerProps) {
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
    const q = searchQuery.trim().toLowerCase();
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
    setAdjustedShares((prev) => rebalanceTaskMix(prev, taskId, value));
  }, []);

  const handleReset = useCallback(() => {
    if (!selectedJob) return;
    const shares: Record<string, number> = {};
    selectedJob.tasks.forEach((t: { id: string; timeShare: number }) => (shares[t.id] = t.timeShare));
    setAdjustedShares(shares);
  }, [selectedJob]);

  const exposureScoreRaw = useMemo(() => {
    if (!selectedJob) return 0;
    return calculateJobExposure({ ...selectedJob, tasks: selectedJob.tasks.map((task) => ({
      ...task, timeShare: adjustedShares[task.id] ?? task.timeShare,
    })) });
  }, [selectedJob, adjustedShares]);

  const exposureScore = useCountUp(exposureScoreRaw, 600);

  const week = selectedJob && summarizeTaskMix(selectedJob.tasks, adjustedShares);
  const source = selectedJob && handbook[selectedJob.id];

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
    { id: "breakdown", label: "Task Breakdown", question: "Which tasks take up the most time?" },
    { id: "timeline", label: "Timeline", question: "When could AI cost less than an hour of work?" },
    { id: "costs", label: "Compute Costs", question: "How much could AI cost per hour?" },
    { id: "benchmarks", label: "Cost Benchmarks", question: "How have AI prices changed?" },
  ];

  return (
    <div>
      {/* Job selector */}
      <div className="mb-8">
        {/* CTA prompt */}
        {!selectedJob && (
          <div className="mb-5 px-5 py-4 rounded-xl bg-[var(--accent)]/[0.07] border border-[var(--accent)]/[0.15] max-w-2xl">
            <p className="text-lg font-semibold text-[var(--foreground)]">
              Search or browse {JOB_PROFILES.length} jobs
            </p>
            <p className="text-base text-[var(--muted)] mt-1">
              <a
                href="/task-visualizer/economy"
                className="text-[var(--accent)] hover:underline font-medium"
              >
                Compare jobs across the U.S. &rarr;
              </a>
            </p>
            <p className="text-base text-slate-700 mt-2">
              These are sample workweeks. We matched {Object.keys(handbook).length} examples to {new Set(Object.values(handbook).map(item => item.url)).size} profiles in the{" "}
              <a className="underline text-accent-text" href="https://www.bls.gov/ooh/">BLS Occupational Outlook Handbook</a>. Several examples share a profile.
            </p>
          </div>
        )}
        {/* Search bar */}
        <div className="relative mb-4" onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          const input = event.currentTarget.querySelector("input");
          const results = [...event.currentTarget.querySelectorAll("button")];
          if (event.key === "Escape") {
            setSearchQuery("");
            input?.focus();
          } else if (event.key === "Enter" && event.target === input && results.length) {
            event.preventDefault();
            results[0].click();
          } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            if (!results.length) return;
            event.preventDefault();
            const index = results.indexOf(event.target as HTMLButtonElement);
            const next = index + (event.key === "ArrowDown" ? 1 : -1);
            (next < 0 ? input : results[next])?.focus();
          }
        }} onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setSearchQuery("");
        }}>
          <input
            type="search"
            aria-label="Search job titles"
            value={searchQuery}
            onChange={(e: { target: { value: string } }) => {
              setSearchQuery(e.target.value);
            }}
            placeholder="Search by job title or field"
            className="w-full max-w-lg px-4 py-3 rounded-xl border border-strong text-md text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
          />
          <span className="sr-only" role="status">{searchQuery.trim() && `${filteredJobs.length} matching examples`}</span>
          {searchQuery.trim() && filteredJobs.length > 0 && (
            <div className="absolute top-full left-0 right-0 max-w-lg mt-1 bg-white rounded-xl border border-strong shadow-lg max-h-[280px] overflow-y-auto z-30">
              {filteredJobs.map((job: JobProfile) => {
                const colors = DEFAULT_CATEGORY_STYLE;
                return (
                  <button
                    key={job.id}
                    onMouseDown={event => event.preventDefault()}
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
                      ${job.medianWagePerHr}/hr assumed
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {searchQuery && filteredJobs.length === 0 && (
            <div className="absolute top-full left-0 right-0 max-w-lg mt-1 bg-white rounded-xl border border-strong shadow-lg z-30">
              <p className="text-base text-[var(--muted)] px-4 py-3">
                No matching example. <Link href="/jobs" className="underline text-accent-text" onMouseDown={event => event.preventDefault()}>Search all job profiles</Link>.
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
                    aria-expanded={isExpanded}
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
              <div>
                <div className="exposure-score relative inline-flex items-center gap-2.5 px-4 py-3 rounded-xl bg-black/[0.02] border border-card overflow-hidden">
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
                    <span aria-hidden="true">{exposureScore}</span><span className="sr-only">{exposureScoreRaw}</span>
                  </p>
                  <span className="relative z-10 text-sm text-[var(--muted)]">
                    /100 · Your task score
                  </span>
                </div>
                <p className="mt-2 text-sm max-w-sm">JobsData scores each task using your hours and our estimates of AI ability and cost. A higher score means AI could do more of the work at lower cost. It can’t predict layoffs.</p>
                <details className="mt-1 max-w-sm">
                  <summary className="cursor-pointer text-sm font-medium text-[var(--accent-text)]">What raises the score?</summary>
                  <p className="mt-1 text-sm text-[var(--muted)]">Each task counts in proportion to your time. We multiply that share by estimated AI ability and a factor that falls from 1 if AI matches pay in 2026 to 0 in 2046 or later. We add those results and multiply by 100. The industry slider changes when employers might adopt AI. It leaves the cost estimates and score unchanged.</p>
                </details>
              </div>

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
                  /hr assumed pay
                </span>
                {source ? (
                  <a href={source.url} className="underline underline-offset-2 text-accent-text">
                    Related BLS profile · {source.title}
                  </a>
                ) : <span>{selectedJob.category} · No matching BLS profile in our data</span>}
                {week && (
                  <span aria-live="polite" className="text-slate-700">
                    <strong>{week.substantialGroups} of {week.groupCount}</strong> task groups take at least 10% of your week.
                  </span>
                )}
              </div>
            </div>

            {/* Plain-language AI impact summary */}
            {dimensionScores[selectedJob.id] && (() => {
              const summary = workerSummary(
                dimensionScores[selectedJob.id].scores,
                dimensionScores[selectedJob.id].title
              );
              return (
                <div
                  className="px-5 py-4 rounded-xl border border-card bg-[var(--accent-light)] max-w-2xl"
                >
                  <p className="text-base font-medium text-[var(--foreground)] leading-snug">
                    <Link className="underline underline-offset-4" href={`/occupation-exposure/${dimensionScores[selectedJob.id].slug}`}>
                      {summary.headline}
                    </Link>
                  </p>
                  <p className="text-sm text-[var(--muted)] mt-2 leading-relaxed">
                    {summary.context}{" "}
                    <Link className="underline" href={`/jobs/${dimensionScores[selectedJob.id].slug}`}>Pay and career options →</Link>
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
          <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-10">
            {/* Left: Sliders */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-md font-semibold text-[var(--foreground)]">
                  How you spend your time
                </h3>
                <button
                  onClick={handleReset}
                  className="text-xs text-[var(--muted)] hover:text-[var(--foreground)] underline"
                >
                  Reset
                </button>
              </div>
              <TaskSliders
                key={selectedJob.id}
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
                />
              )}
            </div>

            {/* Right: Visualizations */}
            <div className="min-w-0">
              {/* Tab bar */}
              <div className="flex flex-wrap gap-1.5 mb-6 border-b border-card">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={activeTab === tab.id}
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

          <ReaderFeedback surface="tasks" />

          {/* Bottom share bar */}
          <div className="mt-8 pt-5 border-t border-card flex flex-wrap gap-y-3 items-center justify-between">
            <p className="text-sm text-[var(--muted)]">
              Share this job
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
