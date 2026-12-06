"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import type { Assessment, AssessmentReport, AssessmentStep, ImplementationRoadmap } from "@/lib/assessment/types";
import { INDUSTRY_LABELS, COMPANY_SIZE_LABELS, AI_MATURITY_LABELS } from "@/lib/assessment/types";
import { trackEvent } from "@/lib/analytics";
import { computeHeadline, formatHeadlineRange } from "@/lib/assessment/headline";

// Sections that start expanded by default
const DEFAULT_EXPANDED = new Set(["summary", "readiness"]);

// Has the roadmap actually been generated, vs. just a default-shaped object
// from the schema? An empty-actions phase is the schema default, not a real
// roadmap.
function hasRoadmap(roadmap?: ImplementationRoadmap): boolean {
  if (!roadmap) return false;
  return Boolean(
    roadmap.immediate?.actions?.length ||
    roadmap.mediumTerm?.actions?.length ||
    roadmap.longTerm?.actions?.length
  );
}

export default function ReportPage() {
  const params = useSearchParams();
  const id = params.get("id");
  const isShared = params.get("shared") === "true";

  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(DEFAULT_EXPANDED));
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  // Optional-section generation state. Each opt-in step (roadmap, roi, risks)
  // tracks its own loading + error state so users can kick off multiple
  // sections in parallel without one blocking the others.
  const [generatingStep, setGeneratingStep] = useState<Record<string, boolean>>({});
  const [stepError, setStepError] = useState<Record<string, string | null>>({});

  const generateOptionalSection = useCallback(async (step: AssessmentStep) => {
    if (!id) return;
    trackEvent("assessment_addon", { section: step });
    setGeneratingStep((prev) => ({ ...prev, [step]: true }));
    setStepError((prev) => ({ ...prev, [step]: null }));

    try {
      const formPayload = new FormData();
      formPayload.append("assessmentId", id);
      formPayload.append("step", step);

      const controller = new AbortController();
      // 270s — sits below the server's 300s maxDuration with headroom for
      // serialization, mirrors the progress page's STEP_TIMEOUT_MS.
      const timeout = setTimeout(() => controller.abort(), 270_000);

      let res: Response;
      try {
        res = await fetch("/api/assessment/analyze", {
          method: "POST",
          body: formPayload,
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Failed to generate ${step}`);
      }

      // Refetch the full assessment so the newly written section appears.
      const refresh = await fetch(`/api/assessment/report?id=${id}`);
      const refreshed = await refresh.json();
      if (refreshed.assessment) {
        setAssessment(refreshed.assessment);
        // Auto-expand the new section so the user sees their result.
        const sectionId = step === "roi" ? "roi" : step === "roadmap" ? "roadmap" : "risks";
        setExpandedSections((prev) => {
          const next = new Set(prev);
          next.add(sectionId);
          return next;
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "An error occurred";
      setStepError((prev) => ({ ...prev, [step]: msg }));
    } finally {
      setGeneratingStep((prev) => ({ ...prev, [step]: false }));
    }
  }, [id]);

  // Maturity edit state — the report is tailored to the reader's
  // currentAiUsage. If the initial guess felt off, they can change it
  // and regenerate the affected steps (profile, tasks, tools).
  const [maturityEditing, setMaturityEditing] = useState(false);
  const [maturitySaving, setMaturitySaving] = useState(false);
  const [maturityRegenerating, setMaturityRegenerating] = useState(false);
  const [maturityError, setMaturityError] = useState<string | null>(null);
  const [maturityDirty, setMaturityDirty] = useState(false);

  const handleMaturityChange = useCallback(async (newLevel: string) => {
    if (!id) return;
    setMaturitySaving(true);
    setMaturityError(null);
    try {
      const res = await fetch("/api/assessment/intake", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessmentId: id, currentAiUsage: newLevel }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Couldn't save the change.");
      }
      // Refetch so the banner reflects the new level immediately.
      const refresh = await fetch(`/api/assessment/report?id=${id}`);
      const refreshed = await refresh.json();
      if (refreshed.assessment) setAssessment(refreshed.assessment);
      setMaturityDirty(true);
      setMaturityEditing(false);
    } catch (err) {
      setMaturityError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setMaturitySaving(false);
    }
  }, [id]);

  const handleRegenerate = useCallback(async () => {
    if (!id) return;
    setMaturityRegenerating(true);
    setMaturityError(null);
    // Re-run the three steps whose output is titrated by maturity:
    // profile → tasks → tools. We do them sequentially because each one
    // reads the previous step's output from the DB. Skip roadmap/roi/risks —
    // user can manually regenerate those if they care.
    try {
      for (const step of ["profile", "tasks", "tools"]) {
        const formPayload = new FormData();
        formPayload.append("assessmentId", id);
        formPayload.append("step", step);
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 270_000);
        try {
          const res = await fetch("/api/assessment/analyze", {
            method: "POST",
            body: formPayload,
            signal: controller.signal,
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || `Failed to regenerate ${step}`);
          }
        } finally {
          clearTimeout(timeout);
        }
      }
      const refresh = await fetch(`/api/assessment/report?id=${id}`);
      const refreshed = await refresh.json();
      if (refreshed.assessment) setAssessment(refreshed.assessment);
      setMaturityDirty(false);
    } catch (err) {
      setMaturityError(err instanceof Error ? err.message : "Regeneration failed");
    } finally {
      setMaturityRegenerating(false);
    }
  }, [id]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedSections(new Set(TOC_SECTIONS.map((s) => s.id)));
  };

  const collapseAll = () => {
    setExpandedSections(new Set());
  };

  useEffect(() => {
    if (!id) return;

    fetch(`/api/assessment/report?id=${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setAssessment(data.assessment);
        trackEvent("assessment_report_view", { shared: isShared });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isShared]);

  const handleDownloadPdf = useCallback(async () => {
    if (!assessment?.report || !assessment?.intake) return;
    setDownloadingPdf(true);

    try {
      const { generatePdf } = await import("@/lib/assessment/pdf-generator");
      const buffer = generatePdf(assessment.intake, assessment.report, true);
      const blob = new Blob([buffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `AI-Action-Plan-${assessment.intake.organizationName.replace(/[^a-zA-Z0-9]/g, "-")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      trackEvent("assessment_export", { format: "pdf" });
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setDownloadingPdf(false);
    }
  }, [assessment]);

  const handleDownloadText = useCallback(() => {
    if (!assessment?.report || !assessment?.intake) return;
    const { generateTextExport } = require("@/lib/assessment/text-export");
    const text = generateTextExport(assessment.intake, assessment.report);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AI-Action-Plan-${assessment.intake.organizationName.replace(/[^a-zA-Z0-9]/g, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    trackEvent("assessment_export", { format: "text" });
  }, [assessment]);

  const handleFeedbackSubmit = async () => {
    if (!id || feedbackRating === null) return;
    setFeedbackSubmitting(true);

    try {
      await fetch("/api/assessment/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentId: id,
          rating: feedbackRating,
          comment: feedbackText.trim() || undefined,
        }),
      });
      setFeedbackSubmitted(true);
    } catch {
      // Silently handle — feedback is best-effort
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  const handleShare = async () => {
    if (!id) return;
    setSharing(true);
    setShareError(null);

    try {
      // Mint a public token server-side. The old implementation just copied
      // the owner's own report URL, which the report API rejects with 403 for
      // anyone but the owner — so every share link ever sent was dead.
      const res = await fetch("/api/assessment/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("Could not create share link");
      const { path } = await res.json();
      const shareUrl = `${window.location.origin}${path}`;

      try {
        await navigator.clipboard.writeText(shareUrl);
      } catch {
        const input = document.createElement("input");
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }

      trackEvent("assessment_share", { method: "copy_link" });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setShareError("Could not create a share link. Please try again.");
    } finally {
      setSharing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 sm:px-10 py-20 text-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-100 rounded w-64 mx-auto mb-4" />
          <div className="h-4 bg-gray-50 rounded w-96 mx-auto" />
        </div>
        <p className="mt-8 text-md text-gray-400">Building your plan...</p>
      </div>
    );
  }

  if (error === "Verification required") {
    const returnUrl = `/assessment/report?id=${id}`;
    return (
      <div className="max-w-3xl mx-auto px-6 sm:px-10 py-20 text-center">
        <h1 className="text-heading font-bold text-gray-900 mb-4">
          Sign in to view your report
        </h1>
        <p className="text-md text-gray-500 mb-6">
          Verify your email to access this AI action plan.
        </p>
        <Link
          href={`/assessment/dashboard?returnTo=${encodeURIComponent(returnUrl)}`}
          className="inline-block bg-accent hover:bg-[#4F52D4] text-white text-md font-medium px-6 py-2.5 rounded-lg transition-colors"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (error || !assessment?.report) {
    return (
      <div className="max-w-3xl mx-auto px-6 sm:px-10 py-20 text-center">
        <h1 className="text-heading font-bold text-gray-900 mb-4">
          {error || "Report not found"}
        </h1>
        <Link href="/assessment/start" className="text-accent hover:underline">
          Start a new plan
        </Link>
      </div>
    );
  }

  // Defensive normalization. A report row stored in the DB may have
  // partial shape — Step 2 written but Step 3 not yet, an older row that
  // predates a schema field, or an opt-in section the user hasn't
  // generated. Without normalizing here, every downstream `.length`,
  // `.map`, and field access becomes a potential undefined crash. We
  // observed "Cannot read properties of undefined (reading 'length')"
  // in production after the dashboard started routing partial reports
  // here via Resume. Normalize once at the top instead of guarding
  // every single access site.
  const r = assessment.report;
  const op = r.organizationProfile || {} as Partial<AssessmentReport["organizationProfile"]>;
  const ra = r.riskAssessment || {} as Partial<AssessmentReport["riskAssessment"]>;
  const report: AssessmentReport = {
    ...r,
    executiveSummary: r.executiveSummary || "",
    organizationProfile: {
      summary: op.summary || "",
      industryContext: op.industryContext || "",
      aiReadinessScore: typeof op.aiReadinessScore === "number" ? op.aiReadinessScore : 0,
      aiReadinessRationale: op.aiReadinessRationale,
      aiReadinessNextSteps: op.aiReadinessNextSteps,
      keyStrengths: op.keyStrengths || [],
      keyGaps: op.keyGaps || [],
    },
    quickWins: r.quickWins || [],
    taskAnalysis: r.taskAnalysis || [],
    toolRecommendations: r.toolRecommendations || [],
    implementationRoadmap: r.implementationRoadmap || {
      immediate: { timeframe: "0-3 months", objectives: [], actions: [], expectedOutcomes: [] },
      mediumTerm: { timeframe: "3-6 months", objectives: [], actions: [], expectedOutcomes: [] },
      longTerm: { timeframe: "6-12+ months", objectives: [], actions: [], expectedOutcomes: [] },
    },
    riskAssessment: {
      overallRiskLevel: ra.overallRiskLevel || "moderate",
      riskContextNote: ra.riskContextNote,
      displacementRisk: ra.displacementRisk || "",
      skillGaps: ra.skillGaps || [],
      changeManagementNotes: ra.changeManagementNotes || "",
      dataPrivacyConsiderations: ra.dataPrivacyConsiderations || "",
      commonPitfalls: ra.commonPitfalls,
      resistanceSources: ra.resistanceSources,
      dataReadinessNote: ra.dataReadinessNote,
      dimensionScores: ra.dimensionScores,
    },
    roiProjections: r.roiProjections || [],
    humanCapabilities: r.humanCapabilities,
    furtherEvaluation: r.furtherEvaluation || [],
  };

  const headline = computeHeadline(report);
  const firstWin = report.quickWins?.find((win) => win.title?.trim() && win.description?.trim());

  const TOC_SECTIONS = [
    { id: "summary", label: "Executive Summary" },
    { id: "readiness", label: "AI Readiness Assessment" },
    { id: "tasks", label: "Task-by-Task Analysis" },
    { id: "tools", label: "Recommended Tools & Services" },
    { id: "roadmap", label: "Implementation Roadmap" },
    { id: "risks", label: "Risks, Pitfalls & Change Management" },
    { id: "roi", label: "ROI Projections" },
    { id: "capabilities", label: "Skills That Grow With AI" },
    { id: "inputs", label: "Your Inputs" },
  ];

  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-10 py-12">
      {/* Cover header */}
      <header className="border-b border-gray-200 pb-8 mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-2">
          AI Action Plan
        </p>
        <h1 className="text-4xl sm:text-title-sm font-bold text-gray-900 leading-tight">
          {assessment.intake.organizationName}
        </h1>
        <p className="text-md text-gray-400 mt-2">
          Prepared {new Date(assessment.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          {" "}&middot; jobsdata.ai
        </p>

        {/* Evidence connection */}
        <p className="text-sm text-gray-400 mt-1.5">
          This plan uses your answers and AI-generated estimates.{" "}
          <Link href="/assessment/methodology" className="text-accent hover:underline">
            How the assessment works
          </Link>
        </p>

        <div className="flex flex-wrap gap-3 mt-5">
          <button
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="flex items-center gap-2 bg-accent hover:bg-[#4F52D4] text-white text-base font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            {downloadingPdf ? "Generating..." : "Download PDF"}
          </button>
          <button
            onClick={handleDownloadText}
            className="flex items-center gap-2 border border-gray-200 hover:border-gray-300 text-gray-600 text-base font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            Export Text
          </button>
          <button
            onClick={handleShare}
            disabled={sharing}
            className="flex items-center gap-2 border border-gray-200 hover:border-gray-300 text-gray-600 text-base font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            aria-describedby="assessment-share-scope"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.06a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.34 8.374" />
            </svg>
            {sharing ? "Creating link..." : copied ? "Link copied!" : "Copy shareable summary link"}
          </button>
        </div>
        <p id="assessment-share-scope" className="max-w-xl text-sm text-gray-600 mt-3">
          Anyone with the link can read the summary, including your organization name, selected task names and recommendations.
          It does not include your email, intake answers, or uploaded files. Only share if the summary is safe to forward.
        </p>
        {copied && <p role="status" className="text-sm text-gray-600 mt-2">Summary link copied.</p>}
        {shareError && <p className="text-sm text-red-600 mt-2">{shareError}</p>}
      </header>

      <section aria-labelledby="first-pilot" className="mb-8 border-y border-gray-200 py-7">
        <h2 id="first-pilot" className="font-serif text-2xl font-bold text-gray-900">Try this first</h2>
        {firstWin ? (
          <div className="mt-3 max-w-xl">
            <h3 className="text-lg font-semibold text-gray-900">{firstWin.title}</h3>
            <p className="mt-1 text-base leading-relaxed text-gray-700">{firstWin.description}</p>
            {firstWin.toolSuggestion && <p className="mt-2 text-sm text-gray-600">Suggested tool: {firstWin.toolSuggestion}</p>}
          </div>
        ) : (
          <p className="mt-3 max-w-xl text-base text-gray-700">Pick one recurring, low-risk task from the analysis below.</p>
        )}
        <ol className="mt-4 max-w-xl list-decimal space-y-2 pl-5 text-sm leading-relaxed text-gray-700">
          <li>Use a public or synthetic example in a tool your organization allows. Don’t connect live systems or share private data for the pilot.</li>
          <li>Compare it with your usual process. Record the full time, including checking and correcting the output, and note any errors that would matter.</li>
          <li>Repeat on a few examples. Keep the workflow only if it saves time without lowering quality; retain human review.</li>
        </ol>
        <a href="#tasks" onClick={() => setExpandedSections((prev) => new Set([...prev, "tasks"]))} className="mt-4 inline-block font-semibold text-accent hover:underline">
          See the tasks this plan is based on ↓
        </a>
      </section>

      {headline && (
        <section className="mb-8 rounded-lg border border-gray-200 bg-gray-50/60 px-7 py-7">
          <p className="text-sm text-gray-500">
            Modeled weekly time savings across analyzed tasks
          </p>
          <p className="mt-2 text-5xl font-bold tracking-tight text-gray-900 tabular-nums">
            {formatHeadlineRange(headline)}
            <span className="ml-3 text-xl font-normal text-gray-400">hours a week</span>
          </p>
          <p className="mt-3 text-sm text-gray-500 leading-relaxed max-w-xl">
            {headline.qualifier}
          </p>
        </section>
      )}

      {/* Maturity calibration banner — shows what AI-experience level this
          report was tailored to, and lets the user fix it if the guess was
          off. Hidden on shared view (a recipient can't change someone
          else's report). */}
      {!isShared && assessment.intake?.currentAiUsage && (
        <div className="mb-8 border border-gray-200 rounded-lg bg-gray-50/60 px-4 py-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="text-sm text-gray-600">
              <span className="font-semibold text-gray-700">Tailored for:</span>{" "}
              <span className="text-accent font-medium">
                {AI_MATURITY_LABELS[assessment.intake.currentAiUsage] || assessment.intake.currentAiUsage}
              </span>
              <span className="text-gray-400"> · AI experience level</span>
            </div>
            {!maturityEditing ? (
              <button
                onClick={() => setMaturityEditing(true)}
                className="text-sm text-accent hover:underline"
              >
                Change my level
              </button>
            ) : (
              <button
                onClick={() => { setMaturityEditing(false); setMaturityError(null); }}
                className="text-sm text-gray-400 hover:text-gray-600"
              >
                Cancel
              </button>
            )}
          </div>

          {maturityEditing && (
            <div className="mt-3 space-y-2">
              <p className="text-xs text-gray-500">
                If this guess feels off — too basic or too advanced — pick a different level and we&apos;ll regenerate
                the parts of the report that change with experience level (profile, tasks, tools).
              </p>
              <div className="grid sm:grid-cols-2 gap-2">
                {(Object.entries(AI_MATURITY_LABELS) as [string, string][]).map(([value, label]) => {
                  const isCurrent = value === assessment.intake.currentAiUsage;
                  return (
                    <button
                      key={value}
                      disabled={maturitySaving || isCurrent}
                      onClick={() => handleMaturityChange(value)}
                      className={`text-left text-sm border rounded-md px-3 py-2 transition-colors ${
                        isCurrent
                          ? "border-accent bg-accent/5 text-accent font-medium cursor-default"
                          : "border-gray-200 bg-white text-gray-700 hover:border-accent/40 hover:bg-accent/[0.02]"
                      } disabled:opacity-60`}
                    >
                      {label} {isCurrent && <span className="text-xs">(current)</span>}
                    </button>
                  );
                })}
              </div>
              {maturitySaving && (
                <p className="text-xs text-gray-400">Saving...</p>
              )}
            </div>
          )}

          {maturityDirty && !maturityEditing && (
            <div className="mt-3 flex items-center justify-between gap-3 flex-wrap pt-3 border-t border-gray-200">
              <p className="text-sm text-amber-700">
                Level updated. Regenerate the report to refresh the profile, tasks, and tool recommendations to match.
              </p>
              <button
                onClick={handleRegenerate}
                disabled={maturityRegenerating}
                className="bg-accent hover:bg-[#4F52D4] text-white text-sm font-medium px-4 py-1.5 rounded-md transition-colors disabled:opacity-50"
              >
                {maturityRegenerating ? "Regenerating…" : "Regenerate report"}
              </button>
            </div>
          )}

          {maturityError && (
            <p className="text-sm text-red-600 mt-2">{maturityError}</p>
          )}
        </div>
      )}

      {/* Where to start — short orientation block before the TOC. Users
          landing on a long report need an opinionated path; without one
          they bounce or scroll randomly. Three concrete entry points,
          ordered by time investment. */}
      <div className="mb-10 border-l-2 border-accent/40 pl-5 py-1">
        <p className="text-xs font-mono uppercase tracking-[0.18em] text-accent mb-3">
          Where to start
        </p>
        <ul className="space-y-2.5 text-base text-gray-700">
          <li className="flex gap-3">
            <span className="text-accent font-bold flex-shrink-0">3 min →</span>
            <span>
              Read the{" "}
              <a
                href="#summary"
                onClick={() => setExpandedSections((prev) => { const next = new Set(prev); next.add("summary"); return next; })}
                className="text-accent hover:underline"
              >
                Executive Summary
              </a>{" "}
              for the headline findings.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-accent font-bold flex-shrink-0">10 min →</span>
            <span>
              Open{" "}
              <a
                href="#tools"
                onClick={() => setExpandedSections((prev) => { const next = new Set(prev); next.add("tools"); return next; })}
                className="text-accent hover:underline"
              >
                Recommended Tools
              </a>{" "}
              and try the first prompt with the &ldquo;start-here&rdquo; tool.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-accent font-bold flex-shrink-0">30 min →</span>
            <span>
              Read your{" "}
              <a
                href="#tasks"
                onClick={() => setExpandedSections((prev) => { const next = new Set(prev); next.add("tasks"); return next; })}
                className="text-accent hover:underline"
              >
                Task Analysis
              </a>{" "}
              and pick one workflow to test this week.
            </span>
          </li>
        </ul>
        <p className="text-xs text-gray-400 mt-4">
          This report is saved — bookmark it and return any time.
        </p>
      </div>

      {/* Table of Contents */}
      <nav className="bg-gray-50 border border-gray-200 rounded-lg p-5 mb-10">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">Contents</h2>
          <div className="flex gap-3">
            <button onClick={expandAll} className="text-xs text-gray-400 hover:text-accent transition-colors">
              Expand all
            </button>
            <button onClick={collapseAll} className="text-xs text-gray-400 hover:text-accent transition-colors">
              Collapse all
            </button>
          </div>
        </div>
        <ol className="space-y-1.5">
          {TOC_SECTIONS.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`} onClick={() => setExpandedSections((prev) => { const next = new Set(prev); next.add(s.id); return next; })} className="text-base text-gray-600 hover:text-accent transition-colors flex gap-2">
                <span className="text-gray-300 w-4 text-right">{i + 1}.</span>
                {s.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* 1. Executive Summary */}
      <Section num={1} id="summary" title="Executive Summary" lede="The headline findings, in plain English." expanded={expandedSections.has("summary")} onToggle={() => toggleSection("summary")}>
        <div className="text-md text-gray-600 leading-[1.7] whitespace-pre-line" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>
          {report.executiveSummary}
        </div>
        {/* Industry context */}
        {report.organizationProfile.industryContext && (
          <div className="mt-5 bg-blue-50 border border-blue-100 rounded-lg p-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-blue-400 mb-2">Industry Context</h4>
            <p className="text-base text-blue-800 leading-relaxed" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{report.organizationProfile.industryContext}</p>
          </div>
        )}
      </Section>

      {/* 2. AI Readiness */}
      <Section num={2} id="readiness" title="AI Readiness Assessment" lede="Where your organization sits today, and what's holding you back from a higher score." expanded={expandedSections.has("readiness")} onToggle={() => toggleSection("readiness")}>
        {report.organizationProfile.aiReadinessScore > 0 && (
          <div className="mb-6">
            <div className="flex items-end gap-4 mb-3">
              <div className="text-[64px] font-black text-accent leading-none" style={{ fontFamily: "'DM Mono', monospace" }}>
                {report.organizationProfile.aiReadinessScore}
              </div>
              <div className="pb-2">
                <div className="text-xl font-semibold text-gray-900">out of 10</div>
                <div className="text-base text-gray-400">{report.organizationProfile.summary}</div>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-accent h-3 rounded-full transition-all duration-500"
                style={{ width: `${report.organizationProfile.aiReadinessScore * 10}%` }}
              />
            </div>
          </div>
        )}
        {report.organizationProfile.aiReadinessRationale && (
          <p className="text-md text-[var(--foreground)]/70 leading-relaxed mt-3" style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}>
            {report.organizationProfile.aiReadinessRationale}
          </p>
        )}
        {report.organizationProfile.aiReadinessNextSteps && report.organizationProfile.aiReadinessNextSteps.length > 0 && (
          <div className="mt-3 bg-indigo-50 border border-indigo-100 rounded-lg p-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-indigo-600 mb-2">To improve your score</h4>
            <ul className="space-y-1">
              {report.organizationProfile.aiReadinessNextSteps.map((step, i) => (
                <li key={i} className="text-base text-indigo-800 flex gap-2">
                  <span className="text-indigo-400 mt-0.5 flex-shrink-0">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          {report.organizationProfile.keyStrengths.length > 0 && (
            <div className="bg-green-50 border border-green-100 rounded-lg p-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-green-600 mb-2">Strengths</h4>
              <ul className="space-y-1.5">
                {report.organizationProfile.keyStrengths.map((s, i) => (
                  <li key={i} className="text-base text-green-800 flex gap-2">
                    <span className="text-green-400 mt-0.5 flex-shrink-0">+</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {report.organizationProfile.keyGaps.length > 0 && (
            <div className="bg-amber-50 border border-amber-100 rounded-lg p-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-amber-600 mb-2">Opportunities</h4>
              <ul className="space-y-1.5">
                {report.organizationProfile.keyGaps.map((g, i) => (
                  <li key={i} className="text-base text-amber-800 flex gap-2">
                    <span className="text-amber-400 mt-0.5 flex-shrink-0">&rarr;</span>
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Section>

      {/* 3. Task-by-Task Analysis */}
      {report.taskAnalysis.length > 0 && (
        <Section num={3} id="tasks" title="Task-by-Task Analysis" lede="Specific tasks AI can take off your plate — sorted by opportunity." expanded={expandedSections.has("tasks")} onToggle={() => toggleSection("tasks")}>
          <p className="text-base text-gray-400 mb-4">
            {report.taskAnalysis.length} tasks analyzed. Sorted by AI opportunity level.
          </p>
          <div className="space-y-4">
            {report.taskAnalysis.map((task, i) => (
              <div key={i} className="border border-gray-200 rounded-lg overflow-hidden">
                {/* Task header */}
                <div className="flex items-center justify-between bg-gray-50 px-4 py-3 border-b border-gray-200">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono text-gray-300">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h4 className="text-md font-semibold text-gray-900">{task.taskName}</h4>
                      <p className="text-xs text-gray-400">{task.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {task.estimatedTimeSaved && (
                      <span className="text-xs text-gray-400 hidden sm:inline">{task.estimatedTimeSaved}</span>
                    )}
                    <OpportunityBadge level={task.aiOpportunity} />
                  </div>
                </div>
                {/* Task body */}
                <div className="px-4 py-3 space-y-3">
                  {task.currentProcess && (
                    <div>
                      <Label>How you do it today</Label>
                      <p className="text-base text-gray-500" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{task.currentProcess}</p>
                    </div>
                  )}
                  <div>
                    <Label>How AI can help</Label>
                    <p className="text-base text-gray-700 leading-relaxed" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{task.aiApproach}</p>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-400">
                    <span>Impact: <b className="text-gray-600">{task.expectedImpact}</b></span>
                    <span>Complexity: <b className="text-gray-600">{task.complexity}</b></span>
                    {task.deploymentModel && (
                      <span>Model: <DeploymentModelBadge model={task.deploymentModel} /></span>
                    )}
                    {task.onetAlignment && <span>O*NET: {task.onetAlignment}</span>}
                  </div>
                  {task.deploymentModelRationale && (
                    <p className="text-sm text-gray-400 italic" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{task.deploymentModelRationale}</p>
                  )}
                  {/* Example tools */}
                  {task.exampleTools && task.exampleTools.length > 0 && (
                    <div className="pt-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Tools</span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {task.exampleTools.map((t, j) => (
                          <span key={j} className="inline-flex items-center gap-1.5 text-sm bg-gray-50 border border-gray-200 text-gray-700 rounded-md px-2.5 py-1">
                            {t.url ? (
                              <a href={t.url} target="_blank" rel="noopener noreferrer" className="text-accent font-medium hover:underline">{t.name} &rarr;</a>
                            ) : <span className="font-medium">{t.name}</span>}
                            {t.free && <span className="text-green-600 text-2xs font-bold bg-green-50 border border-green-200 rounded px-1 py-px">FREE</span>}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Getting started */}
                  {task.gettingStarted && (
                    <div className="bg-accent/[0.04] border border-accent/10 rounded px-3 py-2">
                      <p className="text-sm text-accent font-medium">Quick start: <span className="font-normal text-gray-600">{task.gettingStarted}</span></p>
                    </div>
                  )}
                  {/* Starter prompt */}
                  {task.starterPrompt && (
                    <div className="bg-gray-50 border border-gray-200 rounded px-3 py-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Try it now — paste this into any AI chatbot</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(task.starterPrompt!);
                          }}
                          className="text-xs text-accent hover:underline font-medium"
                        >
                          Copy prompt
                        </button>
                      </div>
                      <p className="text-sm text-gray-600 font-mono leading-relaxed whitespace-pre-wrap">{task.starterPrompt}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Full report sections */}
          {/* 4. Recommended Tools & Services */}
          {report.toolRecommendations.length > 0 && (
            <Section num={4} id="tools" title="Recommended Tools & Services" lede="AI tools to try, ranked by where to start. Each comes with a prompt you can copy and paste." expanded={expandedSections.has("tools")} onToggle={() => toggleSection("tools")}>
              <p className="text-base text-gray-400 mb-4">
                {report.toolRecommendations.length} tools evaluated for your workflow. Sorted by priority.
              </p>
              <div className="space-y-5">
                {report.toolRecommendations.map((tool, i) => (
                  <div key={i} className="border border-gray-200 rounded-lg overflow-hidden">
                    {/* Tool header */}
                    <div className="flex items-center justify-between bg-gray-50 px-4 py-3 border-b border-gray-200">
                      <div>
                        {tool.toolName ? (
                          <>
                            <h4 className="text-lg font-semibold text-gray-900">{tool.toolName}</h4>
                            <p className="text-xs text-gray-400">{tool.category}</p>
                          </>
                        ) : (
                          <h4 className="text-lg font-semibold text-gray-900">{tool.category}</h4>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {tool.estimatedMonthlyCost && (
                          <span className="text-sm text-gray-500">{tool.estimatedMonthlyCost}</span>
                        )}
                        <PriorityBadge tier={tool.priorityTier} />
                      </div>
                    </div>
                    {/* Tool body */}
                    <div className="px-4 py-3 space-y-3">
                      <p className="text-base text-gray-700" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{tool.purpose}</p>
                      <div className="bg-green-50 border border-green-100 rounded px-3 py-2">
                        <p className="text-sm text-green-700"><b>Expected value:</b> {tool.expectedValue}</p>
                      </div>
                      {/* Specific products */}
                      {tool.specificProducts && tool.specificProducts.length > 0 && (
                        <div>
                          <Label>Tools to try</Label>
                          <div className="grid gap-2 mt-1">
                            {tool.specificProducts.map((p, j) => (
                              <div key={j} className="bg-gray-50 border border-gray-100 rounded-lg px-4 py-3">
                                <div className="flex items-center justify-between mb-1">
                                  <div className="flex items-center gap-2">
                                    {p.url ? (
                                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-base font-semibold text-accent hover:underline">
                                        {p.name} &rarr;
                                      </a>
                                    ) : (
                                      <span className="text-base font-semibold text-gray-900">{p.name}</span>
                                    )}
                                    {p.free && (
                                      <span className="text-green-600 font-bold text-2xs bg-green-50 border border-green-200 rounded px-1.5 py-0.5">FREE TIER</span>
                                    )}
                                  </div>
                                </div>
                                {p.pricing && (
                                  <p className="text-sm text-gray-500">{p.pricing}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {/* Real world example */}
                      {tool.realWorldExample && (
                        <div className="bg-blue-50 border border-blue-100 rounded px-3 py-2">
                          <p className="text-sm text-blue-700" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}><b>Real-world example:</b> {tool.realWorldExample}</p>
                        </div>
                      )}
                      {/* Getting started steps */}
                      {tool.gettingStarted && tool.gettingStarted.length > 0 && (
                        <div>
                          <Label>How to get started</Label>
                          <ol className="space-y-1 mt-1">
                            {tool.gettingStarted.map((step, j) => (
                              <li key={j} className="text-sm text-gray-600 flex gap-2">
                                <span className="text-accent font-bold flex-shrink-0">{j + 1}.</span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                      {/* First prompt to copy — the headline value field for
                          non-technical readers. Mirrors the task-level
                          starterPrompt UI so the copy interaction is familiar. */}
                      {tool.firstPromptToCopy && (
                        <div className="bg-gray-50 border border-gray-200 rounded px-3 py-2">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Paste this into the tool to start</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(tool.firstPromptToCopy!);
                              }}
                              className="text-xs text-accent hover:underline font-medium"
                            >
                              Copy prompt
                            </button>
                          </div>
                          <p className="text-sm text-gray-600 font-mono leading-relaxed whitespace-pre-wrap">{tool.firstPromptToCopy}</p>
                          {tool.expectedOutput && (
                            <p className="text-xs text-green-700 mt-2 leading-snug">
                              <span className="font-semibold">You should see:</span> {tool.expectedOutput}
                            </p>
                          )}
                          {tool.commonMistake && (
                            <p className="text-xs text-amber-700 mt-1 leading-snug">
                              <span className="font-semibold">Heads up:</span> {tool.commonMistake}
                            </p>
                          )}
                        </div>
                      )}
                      {/* Success KPIs */}
                      {tool.successKpis && tool.successKpis.length > 0 && (
                        <div>
                          <Label>How to measure success</Label>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {tool.successKpis.map((kpi, j) => (
                              <span key={j} className="inline-flex items-center gap-1 text-sm bg-purple-50 text-purple-700 border border-purple-100 rounded px-2 py-0.5">
                                <svg className="w-3 h-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                                {kpi}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {/* What it replaces + learning time + first task */}
                      {(tool.whatItReplaces || tool.learningTime || tool.firstTask) && (
                        <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 space-y-1.5">
                          {tool.whatItReplaces && (
                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-700">Replaces:</span> {tool.whatItReplaces}</p>
                          )}
                          {tool.learningTime && (
                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-700">Time to learn:</span> {tool.learningTime}</p>
                          )}
                          {tool.firstTask && (
                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-700">Try first:</span> {tool.firstTask}</p>
                          )}
                        </div>
                      )}
                      {/* Meta row */}
                      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-400 pt-1 border-t border-gray-100">
                        <span>Effort: <b className="text-gray-600">{tool.implementationEffort}</b></span>
                        {tool.recommendationTier && (
                          <span>Tier: <b className="text-gray-600">{
                            tool.recommendationTier === "start-here" ? "Start here" :
                            tool.recommendationTier === "add-next" ? "Add next" :
                            "Consider later"
                          }</b></span>
                        )}
                        {tool.upgradeSignal && (
                          <span>Upgrade when: <b className="text-gray-600">{tool.upgradeSignal}</b></span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* 5. Implementation Roadmap (opt-in) */}
          <Section num={5} id="roadmap" title="Implementation Roadmap" lede="A 12-month plan in three phases — what to do this quarter, this half, and this year." expanded={expandedSections.has("roadmap")} onToggle={() => toggleSection("roadmap")}>
            {!hasRoadmap(report.implementationRoadmap) ? (
              <OptionalSectionCta
                title="Generate your roadmap"
                description="A product-agnostic 12-month plan: what to do this quarter, this half, this year. Based on your tasks and tools — typically takes 30–60 seconds."
                buttonLabel="Generate roadmap"
                generating={Boolean(generatingStep.roadmap)}
                error={stepError.roadmap || null}
                onGenerate={() => generateOptionalSection("roadmap")}
              />
            ) : (
            <div className="space-y-8">
              {(["immediate", "mediumTerm", "longTerm"] as const).map((phase) => {
                const data = report.implementationRoadmap[phase];
                const config = {
                  immediate: { label: "Phase 1: Quick Wins", time: "0-3 months", color: "border-green-400", bg: "bg-green-50", text: "text-green-700" },
                  mediumTerm: { label: "Phase 2: Build Momentum", time: "3-6 months", color: "border-blue-400", bg: "bg-blue-50", text: "text-blue-700" },
                  longTerm: { label: "Phase 3: Level Up", time: "6-12+ months", color: "border-purple-400", bg: "bg-purple-50", text: "text-purple-700" },
                }[phase];

                return (
                  <div key={phase} className={`border-l-4 ${config.color} pl-5`}>
                    <div className="flex items-baseline gap-3 mb-3">
                      <h4 className="text-lg font-bold text-gray-900">{config.label}</h4>
                      <span className="text-sm text-gray-400">{config.time}</span>
                    </div>
                    {/* Objectives */}
                    {data.objectives.length > 0 && (
                      <div className={`${config.bg} rounded-lg px-4 py-3 mb-3`}>
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Objectives</p>
                        <ul className="space-y-1">
                          {data.objectives.map((obj, i) => (
                            <li key={i} className={`text-base ${config.text}`}>&bull; {obj}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {/* Actions */}
                    {data.actions.length > 0 && (
                      <div className="space-y-2">
                        {data.actions.map((action, i) => (
                          <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                action.priority === "critical" ? "bg-red-400" :
                                action.priority === "high" ? "bg-amber-400" :
                                action.priority === "medium" ? "bg-blue-400" : "bg-gray-300"
                              }`} />
                              <span className="text-base font-semibold text-gray-900">{action.title}</span>
                              <span className="text-2xs uppercase font-bold text-gray-300 ml-auto">{action.priority}</span>
                            </div>
                            <p className="text-sm text-gray-500 ml-4 leading-relaxed" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{action.description}</p>
                            {action.howTo && (
                              <p className="text-sm text-accent ml-4 mt-1">{action.howTo}</p>
                            )}
                            {action.resource && (
                              <a href={action.resource.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-accent hover:underline ml-4 mt-1">
                                {action.resource.label} &rarr;
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {/* Expected outcomes */}
                    {data.expectedOutcomes && data.expectedOutcomes.length > 0 && (
                      <div className="mt-3 text-sm text-gray-400">
                        <span className="font-semibold">Expected outcomes:</span>{" "}
                        {data.expectedOutcomes.join(". ")}
                      </div>
                    )}
                    {data.estimatedInvestment && (
                      <p className="text-sm text-gray-400 mt-1">
                        <span className="font-semibold">Est. investment:</span> {data.estimatedInvestment}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            )}
          </Section>

          {/* 6. Risk Assessment (opt-in) */}
          <Section num={6} id="risks" title="Risks, Pitfalls & Change Management" lede="Where this goes wrong and how to avoid it — including the skills that grow more valuable with AI." expanded={expandedSections.has("risks")} onToggle={() => toggleSection("risks")}>
            {!report.riskAssessment?.displacementRisk ? (
              <OptionalSectionCta
                title="Generate your risk assessment"
                description="Displacement risk for your role, skill gaps to close, and the human capabilities that grow more valuable alongside AI. Typically takes 30–60 seconds."
                buttonLabel="Generate risk assessment"
                generating={Boolean(generatingStep.risks)}
                error={stepError.risks || null}
                onGenerate={() => generateOptionalSection("risks")}
              />
            ) : (
            <div className="space-y-4">
              {/* Risk context + overall level */}
              <div className="mb-2">
                {report.riskAssessment.riskContextNote && (
                  <p className="text-base text-gray-500 mb-2 leading-relaxed" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>
                    {report.riskAssessment.riskContextNote}
                  </p>
                )}
                <div className="flex items-center gap-3">
                  <span className="text-base text-gray-500">Overall Risk Level:</span>
                  <span className={`text-base font-bold uppercase px-3 py-1 rounded-full ${
                    report.riskAssessment.overallRiskLevel === "low" ? "bg-green-50 text-green-700 border border-green-200" :
                    report.riskAssessment.overallRiskLevel === "moderate" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                    "bg-red-50 text-red-700 border border-red-200"
                  }`}>
                    {report.riskAssessment.overallRiskLevel}
                  </span>
                </div>
                {report.riskAssessment.overallRiskLevel !== "low" && report.humanCapabilities && report.humanCapabilities.length > 0 && (
                  <p className="text-sm text-gray-400 mt-2">
                    See <a href="#capabilities" onClick={() => setExpandedSections((prev) => { const next = new Set(prev); next.add("capabilities"); return next; })} className="text-accent hover:underline">Skills That Grow With AI</a> below for detailed guidance on developing capabilities that make your role more resilient.
                  </p>
                )}
              </div>

              {report.riskAssessment.displacementRisk && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <Label>Role Evolution</Label>
                  <p className="text-base text-gray-600 leading-relaxed" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{report.riskAssessment.displacementRisk}</p>
                </div>
              )}

              {report.riskAssessment.skillGaps.length > 0 && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <Label>Skills to Build</Label>
                  <ul className="space-y-1.5 mt-1">
                    {report.riskAssessment.skillGaps.map((gap, i) => (
                      <li key={i} className="text-base text-gray-600 flex gap-2">
                        <span className="text-accent flex-shrink-0">{i + 1}.</span> {gap}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {report.riskAssessment.dataPrivacyConsiderations && (
                <div className="bg-amber-50 border border-amber-100 rounded-lg p-4">
                  <Label>Data Privacy Considerations</Label>
                  <p className="text-base text-amber-800 leading-relaxed" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{report.riskAssessment.dataPrivacyConsiderations}</p>
                </div>
              )}

              {/* "Making the Transition Smooth" block removed: duplicated the
                  Implementation Roadmap. Change-management guidance now lives
                  inside roadmap actions. Preserves changeManagementNotes on
                  the schema for backward compat with old stored reports. */}

              {/* Common Pitfalls */}
              {report.riskAssessment.commonPitfalls && report.riskAssessment.commonPitfalls.length > 0 && (
                <div className="bg-red-50 border border-red-100 rounded-lg p-4">
                  <Label>Common Pitfalls to Avoid</Label>
                  <p className="text-xs text-gray-400 mb-2">Based on research into why AI projects fail (Stanford Digital Economy Lab, 2026)</p>
                  <ul className="space-y-2">
                    {report.riskAssessment.commonPitfalls.map((pitfall, i) => (
                      <li key={i} className="text-base text-red-800 flex gap-2">
                        <span className="text-red-400 mt-0.5 flex-shrink-0">!</span>
                        {pitfall}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Resistance Sources */}
              {report.riskAssessment.resistanceSources && report.riskAssessment.resistanceSources.length > 0 && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <Label>Where to Expect Pushback</Label>
                  <ul className="space-y-1.5">
                    {report.riskAssessment.resistanceSources.map((source, i) => (
                      <li key={i} className="text-base text-gray-600 flex gap-2">
                        <span className="text-amber-400 mt-0.5 flex-shrink-0">&rarr;</span>
                        {source}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Data Readiness */}
              {report.riskAssessment.dataReadinessNote && (
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                  <Label>Your Data Readiness</Label>
                  <p className="text-base text-blue-800 leading-relaxed" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{report.riskAssessment.dataReadinessNote}</p>
                </div>
              )}
            </div>
            )}
          </Section>

          {/* 7. ROI Projections (opt-in) */}
          <Section num={7} id="roi" title="ROI Projections" lede="Estimated dollar impact for the highest-leverage areas, with the math shown." expanded={expandedSections.has("roi")} onToggle={() => toggleSection("roi")}>
            {report.roiProjections.length === 0 ? (
              <OptionalSectionCta
                title="Project the ROI"
                description="Cost, savings, and time-to-value for the highest-impact areas — with the math shown. Typically takes 20–40 seconds."
                buttonLabel="Generate ROI projections"
                generating={Boolean(generatingStep.roi)}
                error={stepError.roi || null}
                onGenerate={() => generateOptionalSection("roi")}
              />
            ) : (
              <div className="space-y-4">
                {report.roiProjections.map((roi, i) => (
                  <div key={i} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                      <h4 className="text-md font-semibold text-gray-900">{roi.area}</h4>
                    </div>
                    <div className="p-4">
                      {/* Key metrics — hero numbers */}
                      <div className="grid grid-cols-3 gap-4 mb-3">
                        <div className="text-center">
                          <div className="text-xs text-gray-400 mb-1">Current Cost</div>
                          <div className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'DM Mono', monospace" }}>{roi.currentCost}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs text-gray-400 mb-1">Projected Savings</div>
                          <div className="text-2xl font-bold text-green-700" style={{ fontFamily: "'DM Mono', monospace" }}>{roi.projectedSavings}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs text-gray-400 mb-1">Time to Value</div>
                          <div className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'DM Mono', monospace" }}>{roi.timeToValue}</div>
                        </div>
                      </div>
                      {/* Confidence */}
                      <div className="flex items-center gap-2 text-sm mb-2">
                        <span className="text-gray-400">Confidence:</span>
                        <span className={`font-semibold ${
                          roi.confidence === "high" ? "text-green-600" :
                          roi.confidence === "moderate" ? "text-amber-500" : "text-gray-400"
                        }`}>{roi.confidence}</span>
                      </div>
                      {/* Basis */}
                      {roi.basis && (
                        <p className="text-sm text-gray-500 leading-relaxed" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{roi.basis}</p>
                      )}
                      {/* Calculation detail */}
                      {roi.calculationDetail && (
                        <div className="mt-2 bg-gray-50 border border-gray-100 rounded px-3 py-2">
                          <p className="text-xs font-mono text-gray-500">{roi.calculationDetail}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* 8. Human Capabilities — generated as part of the Risks step */}
          {report.humanCapabilities && report.humanCapabilities.length > 0 && (
            <Section num={8} id="capabilities" title="Skills That Grow With AI" lede="Capabilities that become more valuable as AI handles more routine work." expanded={expandedSections.has("capabilities")} onToggle={() => toggleSection("capabilities")}>
              <p className="text-sm text-gray-400 mb-4">
                As AI handles more routine work, these capabilities become <em>more</em> valuable — not less.
                Drawn from our framework of 62 human capabilities scored for AI-era appreciation.
              </p>
              <div className="space-y-3">
                {report.humanCapabilities.map((cap, i) => (
                  <div key={i} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h4 className="text-md font-semibold text-gray-900">{cap.name}</h4>
                      <span className="flex-shrink-0 text-xs font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                        {cap.appreciationScore}/10
                      </span>
                    </div>
                    <p className="text-base text-gray-600 leading-relaxed mb-2" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>
                      {cap.whyItMatters}
                    </p>
                    <div className="bg-gray-50 rounded-md px-3 py-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">How to develop</span>
                      <p className="text-base text-gray-700 mt-0.5">{cap.howToDevelop}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* "Next Steps" (section #9) removed: it duplicated the Implementation
              Roadmap's immediate phase. The roadmap's action list now carries
              that content. See fix/simplify-steps commit for rationale. */}

          {/* 9. Your Inputs */}
          <Section num={9} id="inputs" title="Your Inputs" lede="The information you provided that shaped this report." expanded={expandedSections.has("inputs")} onToggle={() => toggleSection("inputs")}>
            <p className="text-sm text-gray-400 mb-4">What you told us — for reference. The more detail you provide, the more tailored your report.</p>
            <div className="space-y-2">
              {[
                ["Organization", assessment.intake.organizationName],
                ["Industry", INDUSTRY_LABELS[assessment.intake.industry] || assessment.intake.industry],
                ["Size", COMPANY_SIZE_LABELS[assessment.intake.companySize] || assessment.intake.companySize],
                ["Scope", assessment.intake.assessmentScope.replace(/-/g, " ")],
                ...(assessment.intake.departmentName ? [["Department", assessment.intake.departmentName]] : []),
                ...(assessment.intake.jobTitle ? [["Your Role", assessment.intake.jobTitle]] : []),
                ["AI Experience", AI_MATURITY_LABELS[assessment.intake.currentAiUsage] || assessment.intake.currentAiUsage],
                ...(assessment.intake.primaryFunctions.length > 0 ? [["Key Functions", assessment.intake.primaryFunctions.join(", ")]] : []),
                ...(assessment.intake.keyRoles.length > 0 ? [["Key Roles", assessment.intake.keyRoles.join(", ")]] : []),
                ...(assessment.intake.currentTools.length > 0 ? [["Current Tools", assessment.intake.currentTools.join(", ")]] : []),
                ...(assessment.intake.biggestChallenges.length > 0 ? [["Challenges", assessment.intake.biggestChallenges.join("; ")]] : []),
                ...(assessment.intake.goals.length > 0 ? [["Goals", assessment.intake.goals.join("; ")]] : []),
              ].map(([label, value], i) => (
                <div key={i} className="flex gap-3 text-base">
                  <span className="font-semibold text-gray-500 w-28 flex-shrink-0 text-right">{label}</span>
                  <span className="text-gray-700">{value}</span>
                </div>
              ))}
              {/* Open responses */}
              {assessment.intake.teamDescription && (
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <p className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-1">Day-to-day description</p>
                  <p className="text-base text-gray-600 leading-relaxed" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{assessment.intake.teamDescription}</p>
                </div>
              )}
              {assessment.intake.specificProblem && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-1">Specific problem to solve</p>
                  <p className="text-base text-gray-600 leading-relaxed" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{assessment.intake.specificProblem}</p>
                </div>
              )}
              {assessment.intake.additionalContext && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-1">Additional context</p>
                  <p className="text-base text-gray-600 leading-relaxed" style={{ fontFamily: "'Source Serif 4', 'Source Serif Pro', Georgia, serif" }}>{assessment.intake.additionalContext}</p>
                </div>
              )}
            </div>
          </Section>

      {/* Feedback — hide on shared view */}
      {!isShared && (
        <section className="mt-12 pt-8 border-t border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">How was your plan?</h2>
          <p className="text-base text-gray-400 mb-5">Your feedback helps us improve these reports.</p>

          {feedbackSubmitted ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-md text-green-700">
              Thank you for your feedback.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Star rating — accent colored */}
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setFeedbackRating(star)}
                    className="w-10 h-10 rounded-lg border-2 transition-all duration-150"
                    style={{
                      borderColor: feedbackRating !== null && star <= feedbackRating ? "#5C61F6" : undefined,
                      backgroundColor: feedbackRating !== null && star <= feedbackRating ? "rgba(92, 97, 246, 0.1)" : undefined,
                      color: feedbackRating !== null && star <= feedbackRating ? "#5C61F6" : undefined,
                    }}
                  >
                    <svg
                      className="w-5 h-5 mx-auto"
                      fill={feedbackRating !== null && star <= feedbackRating ? "#5C61F6" : "none"}
                      viewBox="0 0 24 24"
                      stroke={feedbackRating !== null && star <= feedbackRating ? "#5C61F6" : "#D1D5DB"}
                      strokeWidth={1.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.562.562 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                    </svg>
                  </button>
                ))}
                <span className="text-sm text-gray-400 self-center ml-2">
                  {feedbackRating === 1 && "Not helpful"}
                  {feedbackRating === 2 && "Needs work"}
                  {feedbackRating === 3 && "Decent"}
                  {feedbackRating === 4 && "Helpful"}
                  {feedbackRating === 5 && "Very helpful"}
                </span>
              </div>

              {/* Text feedback */}
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="What could be better? What was most useful?"
                rows={3}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-base text-gray-700 placeholder-gray-300 focus:outline-none focus:border-accent focus:ring-1 focus:ring-[#5C61F6]/20 resize-none"
              />

              <button
                onClick={handleFeedbackSubmit}
                disabled={feedbackRating === null || feedbackSubmitting}
                className="bg-gray-900 hover:bg-gray-800 text-white text-base font-medium px-5 py-2 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {feedbackSubmitting ? "Sending..." : "Submit Feedback"}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Disclaimer */}
      <div className="mt-12 bg-gray-50 border border-gray-200 rounded-lg p-4 sm:p-6">
        <p className="text-xs leading-[1.7] text-gray-400">
          <span className="font-semibold text-gray-500">Disclaimer:</span> This report is generated using AI and is intended for informational purposes only. It does not constitute professional, legal, financial, or technical advice. The tools, strategies, and recommendations described here are suggestions based on the information you provided and publicly available research. Before implementing any changes to your workflows, adopting new tools, or making organizational decisions based on this report, we strongly encourage you to consult with your internal leadership, IT, legal, compliance, and procurement teams to ensure alignment with your organization&apos;s policies, security requirements, and regulatory obligations. You assume full responsibility for evaluating and acting on any information contained in this report. jobsdata.ai and its affiliates disclaim all liability for any outcomes resulting from the use of this material.
        </p>
      </div>

      {/* Footer */}
      <footer className="mt-6 pt-6 border-t border-gray-200 flex justify-between text-base">
        <Link href="/assessment/dashboard" className="text-gray-400 hover:text-gray-900 transition-colors">
          My Plans
        </Link>
        <Link href="/assessment/start" className="text-accent hover:underline">
          Start a New Plan
        </Link>
      </footer>
    </div>
  );
}

/* ---- Helper Components ---- */

function Section({ num, id, title, lede, expanded, onToggle, children }: { num: number; id: string; title: string; lede?: string; expanded: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <section id={id} className="mb-16 scroll-mt-20">
      {/* Chapter eyebrow — small accent label that makes each section feel
          like a discrete chapter rather than a heading in a wall of text. */}
      <div className="text-xs font-mono uppercase tracking-[0.18em] text-accent mb-2">
        Section {String(num).padStart(2, "0")}
      </div>
      <button
        onClick={onToggle}
        className="w-full flex items-start gap-3 mb-2 group cursor-pointer text-left"
      >
        <h2 className="text-3xl sm:text-[2rem] font-bold text-gray-900 flex-1 leading-[1.15] tracking-tight">
          {title}
        </h2>
        <svg
          className={`w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-transform duration-200 mt-2 flex-shrink-0 ${expanded ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {lede && (
        <p className="text-md text-gray-500 mb-5 max-w-2xl leading-relaxed">
          {lede}
        </p>
      )}
      <div className="border-t border-gray-200 pt-6">
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${expanded ? "max-h-[10000px] opacity-100" : "max-h-0 opacity-0"}`}
        >
          {children}
        </div>
      </div>
    </section>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">{children}</p>;
}

function OptionalSectionCta({
  title,
  description,
  buttonLabel,
  generating,
  error,
  onGenerate,
}: {
  title: string;
  description: string;
  buttonLabel: string;
  generating: boolean;
  error: string | null;
  onGenerate: () => void;
}) {
  return (
    <div className="border border-dashed border-gray-200 bg-gray-50/40 rounded-xl px-5 py-6">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex-1">
          <h4 className="text-md font-semibold text-gray-900 mb-1">{title}</h4>
          <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
          {error && (
            <p className="text-sm text-red-600 mt-2">
              {error}{" "}
              <button onClick={onGenerate} className="underline hover:no-underline">
                Try again
              </button>
            </p>
          )}
        </div>
        <button
          onClick={onGenerate}
          disabled={generating}
          className="bg-accent hover:bg-[#4F52D4] text-white font-medium text-base px-4 py-2 rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2 sm:flex-shrink-0"
        >
          {generating && (
            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          )}
          {generating ? "Generating..." : buttonLabel}
        </button>
      </div>
    </div>
  );
}

function OpportunityBadge({ level }: { level: string }) {
  const colors = {
    high: "bg-green-50 text-green-700 border-green-200",
    medium: "bg-amber-50 text-amber-700 border-amber-200",
    low: "bg-gray-50 text-gray-500 border-gray-200",
  };

  return (
    <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded border ${colors[level as keyof typeof colors] || colors.low}`}>
      {level}
    </span>
  );
}

function PriorityBadge({ tier }: { tier: string }) {
  const colors = {
    immediate: "bg-accent/10 text-accent border-accent/20",
    "medium-term": "bg-amber-50 text-amber-600 border-amber-200",
    "long-term": "bg-gray-50 text-gray-500 border-gray-200",
  };

  return (
    <span className={`text-2xs font-bold uppercase px-2 py-0.5 rounded border whitespace-nowrap ${colors[tier as keyof typeof colors] || colors["long-term"]}`}>
      {tier}
    </span>
  );
}

function DeploymentModelBadge({ model }: { model: string }) {
  const config: Record<string, { label: string; color: string }> = {
    copilot: { label: "Copilot", color: "bg-blue-50 text-blue-700" },
    escalation: { label: "Escalation", color: "bg-green-50 text-green-700" },
    "full-automation": { label: "Full Auto", color: "bg-purple-50 text-purple-700" },
    agentic: { label: "Agentic", color: "bg-orange-50 text-orange-700" },
  };
  const c = config[model] || { label: model, color: "bg-gray-50 text-gray-600" };

  return (
    <span className={`text-2xs font-bold px-1.5 py-0.5 rounded ${c.color}`}>
      {c.label}
    </span>
  );
}
