"use client";

import { Children, cloneElement, isValidElement, useCallback, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import FileUploader, { FileEntry } from "@/components/assessment/FileUploader";
import {
  IndustryCategory,
  CompanySize,
  AiMaturityLevel,
  ToolPreference,
  INDUSTRY_LABELS,
  COMPANY_SIZE_LABELS,
  AI_MATURITY_LABELS,
  TOOL_PREFERENCE_LABELS,
} from "@/lib/assessment/types";
import { INDUSTRY_TEMPLATES } from "@/lib/assessment/taxonomy";
import { HttpError, isNonRetryable } from "@/lib/assessment/http-error";
import RoleEvidence from "@/components/assessment/RoleEvidence";
import { trackEvent } from "@/lib/analytics";
import {
  useSpringPress,
  usePillPop,
  useParticleBurst,
  DelightStyles,
} from "@/components/assessment/delights";

type Step = "you" | "scope" | "tasks" | "upload" | "review";

const STEPS: { key: Step; label: string; short: string }[] = [
  { key: "you", label: "Your work", short: "Work" },
  { key: "scope", label: "Plan focus", short: "Focus" },
  { key: "tasks", label: "Tasks AI Could Touch", short: "Tasks" },
  { key: "upload", label: "Add Context", short: "Context" },
  { key: "review", label: "Confirm & Generate", short: "Review" },
];

interface FormData {
  email: string;
  organizationName: string;
  industry: IndustryCategory | "";
  industryDetail: string;
  companySize: CompanySize | "";
  assessmentScope: "full-organization" | "department" | "team";
  departmentName: string;
  teamDescription: string;
  jobTitle: string;
  primaryFunctions: string[];
  keyRoles: string[];
  currentTools: string;
  currentAiUsage: AiMaturityLevel;
  toolPreference: ToolPreference | "";
  biggestChallenges: string[];
  goals: string[];
  specificProblem: string;
  websiteUrl: string;
  additionalContext: string;
}

const initialFormData: FormData = {
  email: "",
  organizationName: "",
  industry: "",
  industryDetail: "",
  companySize: "",
  assessmentScope: "team",
  departmentName: "",
  teamDescription: "",
  jobTitle: "",
  primaryFunctions: [],
  keyRoles: [],
  currentTools: "",
  currentAiUsage: "none",
  toolPreference: "",
  biggestChallenges: [],
  goals: [],
  specificProblem: "",
  websiteUrl: "",
  additionalContext: "",
};

export default function AssessmentStartPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("you");
  const [form, setForm] = useState<FormData>(initialFormData);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The previous step can end many screens below the next question.
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    stepHeading.current?.focus({ preventScroll: true });
    stepHeading.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [step]);

  // Delight hooks
  const continueSpring = useSpringPress();
  const submitSpring = useSpringPress();
  const { burst, portal } = useParticleBurst();

  useEffect(() => {
    if (submitting) {
      setElapsedSeconds(0);
      timerRef.current = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [submitting]);

  const currentStepIndex = STEPS.findIndex((s) => s.key === step);

  // Keyed on `step` rather than on each setStep call site, so no future
  // navigation path can silently skip instrumentation. This is what makes
  // stage-by-stage drop-off measurable.
  useEffect(() => {
    trackEvent("assessment_step", {
      step,
      index: STEPS.findIndex((s) => s.key === step),
    });
  }, [step]);

  const updateField = useCallback(<K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleArrayItem = useCallback((key: "primaryFunctions" | "keyRoles" | "biggestChallenges" | "goals", item: string) => {
    setForm((prev) => {
      const arr = prev[key];
      return {
        ...prev,
        [key]: arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item],
      };
    });
  }, []);

  const industryTemplate = form.industry ? INDUSTRY_TEMPLATES[form.industry] : null;

  // Score each department by relevance to the user's role description + department name + job title
  const getDeptRelevance = useCallback((deptName: string, deptRoles: string[]): number => {
    const desc = (form.teamDescription + " " + form.departmentName).toLowerCase();
    if (!desc.trim()) return 0;
    const deptLower = deptName.toLowerCase();
    const words = desc.split(/[\s,;./]+/).filter((w) => w.length > 2);
    let score = 0;
    // Department name match
    for (const part of deptLower.split(/[\s/]+/)) {
      if (part.length > 2 && desc.includes(part)) score += 3;
    }
    // Role match
    for (const role of deptRoles) {
      const roleLower = role.toLowerCase();
      for (const part of roleLower.split(/[\s/]+/)) {
        if (part.length > 2 && words.some((w) => w.includes(part) || part.includes(w))) score += 2;
      }
    }
    return score;
  }, [form.teamDescription, form.departmentName]);

  // When moving from scope to tasks, pre-select roles and functions based on description
  const prefillFromDescription = useCallback(() => {
    if (!industryTemplate) return;
    const desc = (form.teamDescription + " " + form.departmentName).toLowerCase();
    if (!desc.trim()) return;

    // Find the most relevant department(s)
    const scored = industryTemplate.departments.map((dept) => ({
      dept,
      score: getDeptRelevance(dept.name, dept.typicalRoles),
    }));
    const topScore = Math.max(...scored.map((s) => s.score));
    if (topScore === 0) return;

    const relevantDepts = scored.filter((s) => s.score > 0).map((s) => s.dept);

    const matchedFunctions = relevantDepts.flatMap((d) => d.keyFunctions);
    const matchedRoles = relevantDepts.flatMap((d) => d.typicalRoles);

    setForm((prev) => ({
      ...prev,
      primaryFunctions: prev.primaryFunctions.length > 0 ? prev.primaryFunctions : matchedFunctions,
      keyRoles: prev.keyRoles.length > 0 ? prev.keyRoles : matchedRoles,
    }));
  }, [form.teamDescription, form.departmentName, industryTemplate, getDeptRelevance]);

  const canAdvance = (): boolean => {
    switch (step) {
      case "you":
        return !!form.email && !!form.organizationName && !!form.industry && !!form.companySize;
      case "scope":
        return true;
      case "tasks":
        return form.primaryFunctions.length > 0;
      case "upload":
        return true;
      case "review":
        return true;
      default:
        return false;
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    trackEvent("assessment_submit", {
      scope: form.assessmentScope,
      hasFiles: files.length > 0,
    });

    // Mirror the server-side caps in src/lib/assessment/schemas.ts so a user
    // pasting a long bio doesn't sail through the form only to be rejected
    // server-side with "Invalid intake data".
    const localIssues: string[] = [];
    if (form.teamDescription.length > 3000) localIssues.push("What you do day-to-day is too long (max 3000 characters)");
    if (form.specificProblem.length > 5000) localIssues.push("Specific problem to solve is too long (max 5000 characters)");
    if (form.additionalContext.length > 5000) localIssues.push("Additional context is too long (max 5000 characters)");
    if (form.industryDetail.length > 500) localIssues.push("Industry detail is too long (max 500 characters)");
    if (form.organizationName.length > 200) localIssues.push("Organization name is too long (max 200 characters)");
    if (form.jobTitle.length > 200) localIssues.push("Job title is too long (max 200 characters)");
    if (form.departmentName.length > 200) localIssues.push("Department is too long (max 200 characters)");
    if (form.keyRoles.length > 30) localIssues.push("Too many key roles (max 30) — please consolidate");
    if (form.primaryFunctions.length > 20) localIssues.push("Too many primary functions (max 20) — please consolidate");
    if (localIssues.length > 0) {
      setError(`Please fix the following before continuing: ${localIssues.slice(0, 3).join("; ")}.`);
      setSubmitting(false);
      return;
    }

    try {
      const intakeData = {
        organizationName: form.organizationName,
        industry: form.industry,
        industryDetail: form.industryDetail,
        companySize: form.companySize,
        assessmentScope: form.assessmentScope,
        departmentName: form.departmentName,
        teamDescription: form.teamDescription,
        jobTitle: form.jobTitle || undefined,
        primaryFunctions: form.primaryFunctions,
        keyRoles: form.keyRoles,
        currentTools: form.currentTools.split(",").map((t) => t.trim()).filter(Boolean),
        currentAiUsage: form.currentAiUsage,
        toolPreference: form.toolPreference || undefined,
        biggestChallenges: form.biggestChallenges,
        goals: form.goals,
        specificProblem: form.specificProblem || undefined,
        websiteUrl: (() => {
          const url = form.websiteUrl.trim();
          if (!url) return "";
          if (!/^https?:\/\//i.test(url)) return `https://${url}`;
          return url;
        })(),
        additionalContext: form.additionalContext,
        uploadedFiles: files.map((f) => f.meta),
      };

      const formPayload = new FormData();
      formPayload.append("intake", JSON.stringify(intakeData));
      formPayload.append("email", form.email);
      formPayload.append("mode", "full");
      formPayload.append("step", "profile"); // Multi-step: start with step 1

      for (const entry of files) {
        formPayload.append("files", entry.file);
      }

      // Retry up to 2 times on network failures. The timeout is aligned with
      // the server's maxDuration (300s) minus a ~30s buffer for serialization
      // and network; Sonnet 4.6 on step 1 is usually fast (Haiku model, ~30s)
      // but we keep parity with the progress page so slow initial calls don't
      // abort prematurely.
      const INITIAL_STEP_TIMEOUT_MS = 270_000;
      let lastErr: Error | null = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), INITIAL_STEP_TIMEOUT_MS);

          const res = await fetch("/api/assessment/analyze", {
            method: "POST",
            body: formPayload,
            signal: controller.signal,
          });
          clearTimeout(timeout);

          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new HttpError(
              data.error ||
                (res.status < 500
                  ? "Please check your inputs and try again."
                  : "Server error — please try again."),
              res.status
            );
          }

          const data = await res.json();
          if (!data.assessmentId) {
            throw new Error("No assessment ID returned. Please try again.");
          }
          // Redirect to progress page for multi-step review
          router.push(`/assessment/progress?id=${data.assessmentId}`);
          return; // Success — exit the function
        } catch (err) {
          lastErr = err instanceof Error ? err : new Error("An error occurred");
          // Don't retry on validation/client errors (any 4xx) — status-based,
          // not message-based, so custom server messages don't defeat the guard
          if (isNonRetryable(lastErr)) throw lastErr;
          // Don't retry on abort (timeout) — show error immediately
          if (lastErr.name === "AbortError") {
            throw new Error("The request took too long. Please try again.");
          }
          // For network errors, retry once after a brief pause
          if (attempt < 1) {
            await new Promise((r) => setTimeout(r, 2000));
          }
        }
      }
      throw lastErr || new Error("Failed to start assessment. Please try again.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-10 py-7 sm:py-10">
      <DelightStyles />
      {portal}
      <h1 className="publication-title !mb-3">Build your AI plan</h1>
      <p className="mb-6 text-base leading-relaxed text-gray-700">
        Pick a task to test with AI. Compare the time it takes, including review and corrections.
      </p>

      {/* Progress bar with arrow segments */}
      <div className="mb-7">
        <div className="grid grid-cols-5 gap-1 sm:flex sm:h-11 sm:items-center sm:gap-0">
          {STEPS.map((s, i) => {
            const isActive = s.key === step;
            const isCompleted = i < currentStepIndex;
            const isClickable = i <= currentStepIndex || (i === currentStepIndex + 1 && canAdvance());
            return (
              <button
                key={s.key}
                onClick={() => {
                  if (!isClickable) return;
                  if (i <= currentStepIndex) {
                    setStep(s.key);
                  } else if (i === currentStepIndex + 1) {
                    if (step === "scope") prefillFromDescription();
                    setStep(s.key);
                  }
                }}
                disabled={!isClickable}
                aria-current={isActive ? "step" : undefined}
                aria-label={s.label}
                className={`relative flex min-h-11 min-w-0 items-center justify-center rounded text-xs font-medium sm:h-full sm:flex-1 sm:[clip-path:var(--step-shape)] transition-colors ${
                  i === 0 ? "rounded-l-lg" : ""
                } ${i === STEPS.length - 1 ? "rounded-r-lg" : ""} ${
                  isActive
                    ? "bg-accent text-white"
                    : isCompleted
                      ? "bg-accent/10 text-accent"
                      : "bg-gray-100 text-gray-600"
                } ${isClickable && !isActive ? "cursor-pointer hover:bg-accent/15" : ""} ${!isClickable ? "cursor-default" : ""}`}
                style={{ "--step-shape": i < STEPS.length - 1
                  ? "polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%, 10px 50%)"
                  : "polygon(0 0, 100% 0, 100% 100%, 0 100%, 10px 50%)"
                } as React.CSSProperties}
              >
                <span className={`${i > 0 ? "sm:pl-2" : ""} ${i < STEPS.length - 1 ? "sm:pr-2" : ""} min-w-0 truncate`}>
                  {isCompleted && (
                    <svg className="mr-1 -mt-0.5 hidden h-3 w-3 sm:inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  )}
                  <span className="sm:hidden">{s.short}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step: About You */}
      {step === "you" && (
        <div className="space-y-6">
          <div>
            <h2 ref={stepHeading} tabIndex={-1} className="scroll-mt-36 font-serif text-2xl font-bold text-gray-900">What’s changing in your field?</h2>
            <p className="mt-2 mb-4 text-base leading-relaxed text-gray-700">
              Look up a role to read industry reporting before you enter an email. The lookup runs in your browser.
            </p>
            <Field label="Your job title or role (optional)">
              <input
                type="text"
                value={form.jobTitle}
                onChange={(e) => updateField("jobTitle", e.target.value)}
                placeholder="For example, registered nurse"
                className="input-field"
              />
            </Field>
            <RoleEvidence title={form.jobTitle} />
          </div>

          <div className="border-t border-gray-200 pt-5">
            <h2 className="font-serif text-2xl font-bold text-gray-900">About your workplace</h2>
            <p className="mt-2 text-base leading-relaxed text-gray-700">
              When you submit, we save your email, answers and plan so you can return.
              {" "}<a className="text-[var(--accent-text)] underline underline-offset-4" href="/assessment/methodology#privacy" target="_blank" rel="noreferrer">What we keep</a>
            </p>
          </div>

          <Field label="Your email" required>
            <input
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
          </Field>

          <Field label="Your company or organization" required>
            <input
              type="text"
              value={form.organizationName}
              onChange={(e) => updateField("organizationName", e.target.value)}
              placeholder="e.g., Smith & Associates, Downtown Bakery, Self-employed"
              className="input-field"
            />
          </Field>

          <Field label="Your industry" required>
            <select
              value={form.industry}
              onChange={(e) => updateField("industry", e.target.value as IndustryCategory)}
              className="input-field"
            >
              <option value="">Select your industry</option>
              {(Object.entries(INDUSTRY_LABELS) as [IndustryCategory, string][]).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>

          {form.industry === "other" && (
            <Field label="Describe your industry">
              <input
                type="text"
                value={form.industryDetail}
                onChange={(e) => updateField("industryDetail", e.target.value)}
                placeholder="e.g., Veterinary services, Event planning"
                className="input-field"
              />
            </Field>
          )}

          <Field label="How many people work there?" required>
            <select
              value={form.companySize}
              onChange={(e) => updateField("companySize", e.target.value as CompanySize)}
              className="input-field"
            >
              <option value="">Select size</option>
              <option value="1-10">Just me / 1-10 people</option>
              <option value="11-50">11-50 people</option>
              <option value="51-200">51-200 people</option>
              <option value="201-500">201-500 people</option>
              <option value="501-1000">501-1,000 people</option>
              <option value="1001-5000">1,001-5,000 people</option>
              <option value="5001+">5,001+ people</option>
            </select>
          </Field>
        </div>
      )}

      {/* Step: Your Role */}
      {step === "scope" && (
        <div className="space-y-6">
          <div>
            <h2 ref={stepHeading} tabIndex={-1} className="scroll-mt-36 font-serif text-2xl font-bold text-gray-900 mb-2">Who is this plan for?</h2>
            <p className="text-md text-gray-500">
              Choose the work you want to focus on.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            {([
              { value: "team", label: "My Work", desc: "Focus on my specific role and tasks" },
              { value: "department", label: "My Team", desc: "My department or team's workflows" },
              { value: "full-organization", label: "The Whole Business", desc: "All functions across the business" },
            ] as const).map((option) => (
              <button
                key={option.value}
                onClick={() => updateField("assessmentScope", option.value)}
                className={`text-left p-4 rounded-xl border-2 transition-colors ${
                  form.assessmentScope === option.value
                    ? "border-accent bg-accent/[0.04]"
                    : "border-gray-200 hover:border-gray-300 bg-gray-50"
                }`}
              >
                <div className="text-md font-semibold text-gray-900 mb-1">{option.label}</div>
                <div className="text-sm text-gray-400">{option.desc}</div>
              </button>
            ))}
          </div>

          {form.assessmentScope === "department" && (
            <Field label="What team or department?">
              <input
                type="text"
                value={form.departmentName}
                onChange={(e) => updateField("departmentName", e.target.value)}
                placeholder="e.g., Marketing, Operations, Front office"
                className="input-field"
              />
            </Field>
          )}

          {form.assessmentScope === "team" && (
            <Field label="Describe what you do day-to-day">
              <textarea
                value={form.teamDescription}
                onChange={(e) => updateField("teamDescription", e.target.value)}
                placeholder="e.g., I handle client intake, scheduling, invoicing, and follow-up communications. I also manage our social media and monthly newsletter."
                className="input-field min-h-[80px] resize-y"
                maxLength={3000}
              />
              <p className="text-xs text-gray-300 mt-1 text-right">{form.teamDescription.length}/3,000</p>
            </Field>
          )}

          <Field label="How much are you using AI today?">
            <select
              value={form.currentAiUsage}
              onChange={(e) => updateField("currentAiUsage", e.target.value as AiMaturityLevel)}
              className="input-field"
            >
              {(Object.entries(AI_MATURITY_LABELS) as [AiMaturityLevel, string][]).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
              Your answer sets how much guidance we include. You can change it later.
            </p>
          </Field>
        </div>
      )}

      {/* Step: Your Work */}
      {step === "tasks" && (
        <div className="space-y-6">
          <div>
            <h2 ref={stepHeading} tabIndex={-1} className="scroll-mt-36 font-serif text-2xl font-bold text-gray-900 mb-2">What does your work look like?</h2>
            <p className="text-md text-gray-500">
              These suggestions come from an industry checklist. Keep only tasks you do and add any that are missing.
            </p>
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-3">Tasks I spend time on</label>
            {industryTemplate && (() => {
              const sorted = [...industryTemplate.departments]
                .map((d) => ({ ...d, relevance: getDeptRelevance(d.name, d.typicalRoles) }))
                .sort((a, b) => b.relevance - a.relevance);
              const relevant = sorted.filter((d) => d.relevance > 0);
              const other = sorted.filter((d) => d.relevance === 0);
              const showGrouped = relevant.length > 0;
              return (
                <div className="space-y-4 mb-3">
                  {showGrouped ? (
                    <>
                      {relevant.map((dept) => (
                        <div key={dept.name}>
                          <p className="text-sm font-medium text-accent mb-2">{dept.name}</p>
                          <div className="flex flex-wrap gap-2">
                            {dept.keyFunctions.map((fn) => (
                              <PillButton
                                key={fn}
                                label={fn}
                                isSelected={form.primaryFunctions.includes(fn)}
                                onClick={() => toggleArrayItem("primaryFunctions", fn)}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                      {other.length > 0 && (
                        <details className="group">
                          <summary className="text-sm font-medium text-gray-400 cursor-pointer hover:text-gray-600 transition-colors">
                            Other departments ({other.length})
                          </summary>
                          <div className="mt-3 space-y-4">
                            {other.map((dept) => (
                              <div key={dept.name}>
                                <p className="text-sm font-medium text-gray-400 mb-2">{dept.name}</p>
                                <div className="flex flex-wrap gap-2">
                                  {dept.keyFunctions.map((fn) => (
                                    <PillButton
                                      key={fn}
                                      label={fn}
                                      isSelected={form.primaryFunctions.includes(fn)}
                                      onClick={() => toggleArrayItem("primaryFunctions", fn)}
                                    />
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {sorted.flatMap((d) => d.keyFunctions).map((fn) => (
                        <PillButton
                          key={fn}
                          label={fn}
                          isSelected={form.primaryFunctions.includes(fn)}
                          onClick={() => toggleArrayItem("primaryFunctions", fn)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
            <AddCustomItem
              placeholder="Add a task not listed above"
              onAdd={(val) => {
                if (!form.primaryFunctions.includes(val)) {
                  setForm((prev) => ({ ...prev, primaryFunctions: [...prev.primaryFunctions, val] }));
                }
              }}
            />
            {form.primaryFunctions
              .filter((fn) => !industryTemplate?.departments.flatMap((d) => d.keyFunctions).includes(fn))
              .map((fn) => (
                <span key={fn} className="inline-flex max-w-[calc(100%_-_0.5rem)] items-center gap-1 text-base pl-3 pr-1.5 py-1.5 rounded-xl border border-accent bg-accent/[0.1] text-accent mr-2 mt-2">
                  <span className="min-w-0 [overflow-wrap:anywhere]">{fn}</span>
                  <button
                    type="button"
                    aria-label={`Remove task ${fn}`}
                    onClick={() => toggleArrayItem("primaryFunctions", fn)}
                    className="size-7 shrink-0 rounded-full hover:text-red-500 focus-visible:outline-2"
                  >
                    &times;
                  </button>
                </span>
              ))}
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-3">My role (or roles I work with)</label>
            {industryTemplate && (() => {
              const sorted = [...industryTemplate.departments]
                .map((d) => ({ ...d, relevance: getDeptRelevance(d.name, d.typicalRoles) }))
                .sort((a, b) => b.relevance - a.relevance);
              const relevant = sorted.filter((d) => d.relevance > 0);
              const other = sorted.filter((d) => d.relevance === 0);
              const showGrouped = relevant.length > 0;
              return (
                <div className="space-y-4 mb-3">
                  {showGrouped ? (
                    <>
                      {relevant.map((dept) => (
                        <div key={dept.name}>
                          <p className="text-sm font-medium text-accent mb-2">{dept.name}</p>
                          <div className="flex flex-wrap gap-2">
                            {dept.typicalRoles.map((role) => (
                              <PillButton
                                key={role}
                                label={role}
                                isSelected={form.keyRoles.includes(role)}
                                onClick={() => toggleArrayItem("keyRoles", role)}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                      {other.length > 0 && (
                        <details className="group">
                          <summary className="text-sm font-medium text-gray-400 cursor-pointer hover:text-gray-600 transition-colors">
                            Other departments ({other.length})
                          </summary>
                          <div className="mt-3 space-y-4">
                            {other.map((dept) => (
                              <div key={dept.name}>
                                <p className="text-sm font-medium text-gray-400 mb-2">{dept.name}</p>
                                <div className="flex flex-wrap gap-2">
                                  {dept.typicalRoles.map((role) => (
                                    <PillButton
                                      key={role}
                                      label={role}
                                      isSelected={form.keyRoles.includes(role)}
                                      onClick={() => toggleArrayItem("keyRoles", role)}
                                    />
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {sorted.flatMap((d) => d.typicalRoles).map((role) => (
                        <PillButton
                          key={role}
                          label={role}
                          isSelected={form.keyRoles.includes(role)}
                          onClick={() => toggleArrayItem("keyRoles", role)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
            <AddCustomItem
              placeholder="Add a role not listed above"
              onAdd={(val) => {
                if (!form.keyRoles.includes(val)) {
                  setForm((prev) => ({ ...prev, keyRoles: [...prev.keyRoles, val] }));
                }
              }}
            />
            {form.keyRoles
              .filter((r) => !industryTemplate?.departments.flatMap((d) => d.typicalRoles).includes(r))
              .map((role) => (
                <span key={role} className="inline-flex max-w-[calc(100%_-_0.5rem)] items-center gap-1 text-base pl-3 pr-1.5 py-1.5 rounded-xl border border-accent bg-accent/[0.1] text-accent mr-2 mt-2">
                  <span className="min-w-0 [overflow-wrap:anywhere]">{role}</span>
                  <button
                    type="button"
                    aria-label={`Remove role ${role}`}
                    onClick={() => toggleArrayItem("keyRoles", role)}
                    className="size-7 shrink-0 rounded-full hover:text-red-500 focus-visible:outline-2"
                  >
                    &times;
                  </button>
                </span>
              ))}
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-3">What slows you down?</label>
            <div className="flex flex-wrap gap-2">
              {[
                ...(industryTemplate?.commonChallenges || []),
                "Too many repetitive tasks",
                "Not enough hours in the day",
                "Communication takes forever",
                "Data entry and manual processes",
                "Hard to keep up with everything",
                "Writing takes too long",
                "Searching for information",
              ].filter((v, i, a) => a.indexOf(v) === i).map((challenge) => (
                <PillButton
                  key={challenge}
                  label={challenge}
                  isSelected={form.biggestChallenges.includes(challenge)}
                  onClick={() => toggleArrayItem("biggestChallenges", challenge)}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-3">What would you like help with?</label>
            <div className="flex flex-wrap gap-2">
              {[
                "Get repetitive tasks off my plate",
                "Write faster (emails, reports, proposals)",
                "Make better use of data I already have",
                "Respond to clients/customers faster",
                "Keep better organized",
                "Learn new skills",
                "Free up time for creative / strategic work",
                "Stop doing things that don't need a human",
                "Help my team work more efficiently",
              ].map((goal) => (
                <PillButton
                  key={goal}
                  label={goal}
                  isSelected={form.goals.includes(goal)}
                  onClick={() => toggleArrayItem("goals", goal)}
                />
              ))}
            </div>
          </div>

          <Field label="What problem would you like to solve? (optional)">
            <textarea
              value={form.specificProblem}
              onChange={(e) => updateField("specificProblem", e.target.value)}
              placeholder="e.g., I spend 10+ hours a week writing proposals and each one is slightly different. I need a way to generate first drafts faster."
              className="input-field min-h-[80px] resize-y"
              maxLength={5000}
            />
            <p className="text-xs text-gray-300 mt-1 text-right">{form.specificProblem.length}/5,000</p>
          </Field>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-3">How do you want to approach AI tools?</label>
            <div className="grid sm:grid-cols-2 gap-3">
              {(Object.entries(TOOL_PREFERENCE_LABELS) as [ToolPreference, string][]).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => updateField("toolPreference", value)}
                  className={`text-left p-3 rounded-xl border-2 transition-colors ${
                    form.toolPreference === value
                      ? "border-accent bg-accent/[0.04]"
                      : "border-gray-200 hover:border-gray-300 bg-gray-50"
                  }`}
                >
                  <div className="text-base font-medium text-gray-900">{label}</div>
                </button>
              ))}
            </div>
          </div>

          <Field label="Tools and software I use regularly (comma-separated)">
            <input
              type="text"
              value={form.currentTools}
              onChange={(e) => updateField("currentTools", e.target.value)}
              placeholder="e.g., Google Docs, QuickBooks, Slack, Excel, Canva, GitHub Copilot"
              className="input-field"
            />
            <p className="text-xs text-gray-400 mt-1">
              Include AI tools you already have.
            </p>
          </Field>
        </div>
      )}

      {/* Step: Upload */}
      {step === "upload" && (
        <div className="space-y-6">
          <div>
            <h2 ref={stepHeading} tabIndex={-1} className="scroll-mt-36 font-serif text-2xl font-bold text-gray-900 mb-2">Add examples (optional)</h2>
            <p className="text-md text-gray-500">
              Use public examples or remove private details first. We discard original files but may save answers, file names, summaries and your report.
            </p>
          </div>

          {/* Always-visible upload guidance — explains what works and what
              doesn't, regardless of industry. Renders before the industry-
              specific panel below so users see the universals first. */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="bg-green-50/50 border border-green-100 rounded-lg p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-green-700 mb-2">What works well</p>
              <ul className="space-y-1.5 text-sm text-gray-700">
                <li className="flex gap-2"><span className="text-green-500 flex-shrink-0">+</span> Job descriptions and role definitions</li>
                <li className="flex gap-2"><span className="text-green-500 flex-shrink-0">+</span> Employee handbooks, SOPs, process docs</li>
                <li className="flex gap-2"><span className="text-green-500 flex-shrink-0">+</span> Onboarding or training guides</li>
                <li className="flex gap-2"><span className="text-green-500 flex-shrink-0">+</span> Org charts (text-based, not images)</li>
                <li className="flex gap-2"><span className="text-green-500 flex-shrink-0">+</span> About / services pages exported to PDF</li>
              </ul>
            </div>
            <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">Leave these out</p>
              <ul className="space-y-1.5 text-sm text-gray-700">
                <li className="flex gap-2"><span className="text-amber-500 flex-shrink-0">!</span> Scanned PDFs without a text layer</li>
                <li className="flex gap-2"><span className="text-amber-500 flex-shrink-0">!</span> Image-only documents (PNG/JPG screenshots)</li>
                <li className="flex gap-2"><span className="text-amber-500 flex-shrink-0">!</span> Password-protected or encrypted files</li>
                <li className="flex gap-2"><span className="text-amber-500 flex-shrink-0">!</span> Long financial reports or contracts</li>
                <li className="flex gap-2"><span className="text-amber-500 flex-shrink-0">!</span> Sensitive client data, employee records or confidential material. Automated redaction can miss details.</li>
              </ul>
            </div>
          </div>

          <p className="text-sm text-gray-400 -mt-2">
            Choose a few short documents. We read the first few pages of each.
          </p>

          {industryTemplate && industryTemplate.suggestedUploads && industryTemplate.suggestedUploads.length > 0 && (
            <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
              <p className="text-sm font-semibold text-accent uppercase tracking-wider mb-2">
                Especially helpful for {INDUSTRY_LABELS[form.industry as IndustryCategory] || "your industry"}
              </p>
              <ul className="space-y-1">
                {industryTemplate.suggestedUploads.map((item) => (
                  <li key={item} className="text-base text-gray-500 flex gap-2">
                    <span className="text-gray-300">-</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <FileUploader files={files} onFilesChange={setFiles} />

          <Field label="Your company website (optional)">
            <input
              type="url"
              value={form.websiteUrl}
              onChange={(e) => updateField("websiteUrl", e.target.value)}
              placeholder="https://yourcompany.com"
              className="input-field"
            />
            <p className="text-xs text-gray-400 mt-1">
              Use a public page that describes your work.
            </p>
          </Field>

          <Field label="Anything else we should know? (optional)">
            <textarea
              value={form.additionalContext}
              onChange={(e) => updateField("additionalContext", e.target.value)}
              placeholder="e.g., I spend most of my time on invoicing and follow-ups. I've tried ChatGPT a few times but don't know how to make it work for my specific tasks."
              className="input-field min-h-[100px] resize-y"
              maxLength={5000}
            />
            <p className="text-xs text-gray-300 mt-1 text-right">{form.additionalContext.length}/5,000</p>
          </Field>
        </div>
      )}

      {/* Step: Review */}
      {step === "review" && (
        <div className="space-y-6">
          <div>
            <h2 ref={stepHeading} tabIndex={-1} className="scroll-mt-36 font-serif text-2xl font-bold text-gray-900 mb-2">Ready to go</h2>
            <p className="text-md text-gray-500">
              Check your answers
            </p>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 space-y-4">
            <ReviewRow label="You" value={form.email} />
            <ReviewRow label="Company" value={form.organizationName} />
            <ReviewRow label="Industry" value={form.industry ? INDUSTRY_LABELS[form.industry] : "-"} />
            <ReviewRow label="Size" value={form.companySize ? COMPANY_SIZE_LABELS[form.companySize] : "-"} />
            {form.jobTitle && <ReviewRow label="Role" value={form.jobTitle} />}
            <ReviewRow label="Focus" value={
              form.assessmentScope === "team" ? "My work" :
              form.assessmentScope === "department" ? `My team (${form.departmentName || "not specified"})` :
              "The whole business"
            } />
            <ReviewRow label="AI experience" value={AI_MATURITY_LABELS[form.currentAiUsage]} />
            {form.toolPreference && <ReviewRow label="Tool approach" value={TOOL_PREFERENCE_LABELS[form.toolPreference]} />}
            <ReviewRow label="Tasks" value={form.primaryFunctions.join(", ") || "None selected"} />
            <ReviewRow label="Friction" value={form.biggestChallenges.join(", ") || "None selected"} />
            <ReviewRow label="Goals" value={form.goals.join(", ") || "None selected"} />
            {form.specificProblem && <ReviewRow label="Problem to solve" value={form.specificProblem} />}
            <ReviewRow label="Documents" value={files.length > 0 ? `${files.length} file(s)` : "None"} />
            {form.websiteUrl && <ReviewRow label="Website" value={form.websiteUrl} />}
          </div>

          <p className="text-base leading-relaxed text-gray-700">
            The plan estimates time from your tasks. Check current prices and billing terms before you buy a tool.
            {" "}<a className="text-[var(--accent-text)] underline underline-offset-4" href="/assessment/methodology#tools" target="_blank" rel="noreferrer">See vendor prices and check dates</a>
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-base text-red-600">
              {error}
            </div>
          )}

          {submitting ? (
            <div className="border border-accent/20 bg-accent/5 rounded-xl p-6 space-y-5">
              <div className="flex items-center gap-3">
                <svg className="animate-spin h-5 w-5 text-accent" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <div>
                  <p className="text-md font-medium text-gray-900">
                    Building your work profile…
                  </p>
                  <p className="text-sm text-gray-600 mt-0.5">
                    Next, we’ll look at your tasks and suggest tools to try.
                  </p>
                </div>
              </div>
              <div className="text-sm text-gray-600">
                <span>{Math.floor(elapsedSeconds / 60)}:{(elapsedSeconds % 60).toString().padStart(2, "0")} elapsed</span>
              </div>
            </div>
          ) : (
            <>
              <button
                onClick={(e) => {
                  burst(e.clientX, e.clientY, 16);
                  handleSubmit();
                }}
                disabled={submitting}
                className="w-full bg-accent hover:bg-[#4F52D4] text-white font-semibold text-md py-3 rounded-lg transition-colors disabled:opacity-50"
                style={submitSpring.style}
                {...submitSpring.handlers}
              >
                Create my plan
              </button>

              <p className="text-sm text-gray-400 text-center">
                We save your answers and report, not the original uploaded files.
              </p>
            </>
          )}
        </div>
      )}

      {/* Navigation */}
      {step !== "review" && (
        <div className="flex justify-between mt-10">
          <button
            onClick={() => setStep(STEPS[currentStepIndex - 1]?.key || "you")}
            disabled={currentStepIndex === 0}
            className="text-base text-gray-400 hover:text-gray-900 disabled:opacity-30 disabled:cursor-default transition-colors"
          >
            Back
          </button>
          <button
            onClick={(e) => {
              burst(e.clientX, e.clientY, 10);
              const nextStep = STEPS[currentStepIndex + 1]?.key || "review";
              if (step === "scope" && nextStep === "tasks") prefillFromDescription();
              setStep(nextStep);
            }}
            disabled={!canAdvance()}
            className="text-base font-medium bg-accent hover:bg-[#4F52D4] disabled:opacity-30 disabled:cursor-default text-white px-6 py-2 rounded-lg transition-colors"
            style={continueSpring.style}
            {...continueSpring.handlers}
          >
            Continue
          </button>
        </div>
      )}

      {/* Inline styles for form fields */}
      <style jsx global>{`
        .assessment-wrapper .input-field {
          width: 100%;
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 0.5rem;
          padding: 0.625rem 0.875rem;
          font-size: 16px;
          color: #111827;
          outline: none;
          transition: border-color 0.15s ease;
        }
        .assessment-wrapper .input-field:focus {
          border-color: var(--accent-text);
          outline: 2px solid var(--accent-text);
          outline-offset: 2px;
        }
        .assessment-wrapper .input-field::placeholder {
          color: #9ca3af;
        }
        .assessment-wrapper select.input-field {
          appearance: none;
          cursor: pointer;
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
          background-position: right 0.5rem center;
          background-repeat: no-repeat;
          background-size: 1.25rem;
        }
      `}</style>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-base font-medium text-gray-700 mb-2">
        {label}
        {required && <span className="text-accent ml-0.5">*</span>}
      </label>
      {Children.map(children, child =>
        isValidElement<{ id?: string; "aria-required"?: boolean }>(child) && ["input", "textarea", "select"].includes(String(child.type))
          ? cloneElement(child, { id, "aria-required": required })
          : child
      )}
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4">
      <span className="text-base text-gray-600 w-20 sm:w-28 flex-shrink-0">{label}</span>
      <span className="min-w-0 break-words text-base text-gray-700">{value}</span>
    </div>
  );
}

function AddCustomItem({ placeholder, onAdd }: { placeholder: string; onAdd: (value: string) => void }) {
  const [value, setValue] = useState("");

  const handleAdd = () => {
    const trimmed = value.trim();
    if (trimmed) {
      onAdd(trimmed);
      setValue("");
    }
  };

  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAdd(); } }}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-base text-gray-900 placeholder:text-gray-400 outline-none focus:border-accent"
      />
      <button
        type="button"
        onClick={handleAdd}
        disabled={!value.trim()}
        className="text-base font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-accent hover:text-accent transition-colors disabled:opacity-30 disabled:cursor-default"
      >
        Add
      </button>
    </div>
  );
}

function PillButton({
  label,
  isSelected,
  onClick,
}: {
  label: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  const { style } = usePillPop(isSelected);
  return (
    <button
      onClick={onClick}
      className={`text-base px-3 py-1.5 rounded-full border transition-colors ${
        isSelected
          ? "border-accent bg-accent/[0.1] text-accent"
          : "border-gray-200 text-gray-500 hover:border-gray-300"
      }`}
      style={style}
    >
      {label}
    </button>
  );
}
