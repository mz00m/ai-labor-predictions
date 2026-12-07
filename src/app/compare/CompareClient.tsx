"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getAllPredictions } from "@/lib/data-loader";
import { EvidenceTier, Prediction } from "@/lib/types";
import { US_EMPLOYMENT_SLUG, usEmploymentFinding, usEmploymentTitle } from "@/lib/us-employment-evidence";
import { WAGE_SLUG, wageTitle } from "@/lib/wage-evidence";
import { BTOS_SLUG, comparableHistory } from "@/lib/btos-adoption";
import AIAdoptionChart from "@/components/AIAdoptionChart";
import PredictionChart from "@/components/PredictionChart";
import { COMPARE_LIMIT, parseCompareSlugs } from "./compare-selection";

const CATEGORY_LABELS: Record<string, string> = {
  displacement: "Job Displacement",
  wages: "Wage Impact",
  adoption: "AI Adoption",
  signals: "Corporate Signals",
  exposure: "Workforce Exposure",
};

const CATEGORY_COLORS: Record<string, string> = {
  displacement: "#F66B5C",
  wages: "#3b82f6",
  adoption: "#22c55e",
  signals: "#5C61F6",
  exposure: "#8b5cf6",
};

export default function CompareClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const allPredictions = useMemo(() => getAllPredictions(), []);
  const allTiers: EvidenceTier[] = [1, 2, 3, 4];

  // Shared URLs obey the same limits as the interactive picker.
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() => {
    const valid = new Set(allPredictions.map(({ slug }) => slug));
    return parseCompareSlugs(searchParams.get("s"), valid);
  });
  const [pickerOpen, setPickerOpen] = useState(selectedSlugs.length === 0);
  const [copied, setCopied] = useState(false);

  // Update URL when selection changes
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedSlugs.length > 0) {
      params.set("s", selectedSlugs.join(","));
    }
    const newUrl = selectedSlugs.length > 0
      ? `/compare?${params.toString()}`
      : "/compare";
    router.replace(newUrl, { scroll: false });
  }, [selectedSlugs, router]);

  function toggleSlug(slug: string) {
    setSelectedSlugs((prev: string[]) =>
      prev.includes(slug)
        ? prev.filter((s: string) => s !== slug)
        : prev.length < COMPARE_LIMIT
          ? [...prev, slug]
          : prev
    );
  }

  const selectedPredictions = selectedSlugs
    .map((s: string) => allPredictions.find((p: Prediction) => p.slug === s))
    .filter((p: Prediction | undefined): p is Prediction => !!p);

  // Group predictions by category for the selector
  const grouped = useMemo(() => {
    const map: Record<string, Prediction[]> = {};
    for (const p of allPredictions) {
      const cat = p.category;
      if (!map[cat]) map[cat] = [];
      map[cat].push(p);
    }
    return map;
  }, [allPredictions]);

  async function copyShareLink() {
    const url = `https://jobsdata.ai/compare?s=${selectedSlugs.join(",")}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex items-center gap-2 text-base text-[var(--muted)]">
        <Link href="/" className="hover:text-[var(--foreground)] font-medium">
          Dashboard
        </Link>
        <span className="opacity-30">/</span>
        <span className="text-[var(--foreground)] font-medium">Compare</span>
      </div>

      <div className="max-w-3xl">
        <h1 className="publication-title mb-3">
          Compare research charts
        </h1>
        <p className="text-lg text-[var(--muted)] leading-relaxed">
          Choose up to four charts. Check each measure and scale before comparing them: job counts, survey readings, and study estimates aren’t interchangeable.
        </p>
      </div>

      {/* Prediction selector */}
      <details className="border-y border-divider py-3" open={pickerOpen} onToggle={(event) => setPickerOpen(event.currentTarget.open)}>
        <summary className="cursor-pointer rounded-sm px-1 py-2 font-semibold focus-visible:outline focus-visible:outline-2">
          Choose charts · {selectedSlugs.length}/{COMPARE_LIMIT} selected
        </summary>
        <div className="mt-3 space-y-4">
          {Object.entries(grouped).map(([category, predictions]) => (
            <div key={category}>
              <h2 className="text-sm font-bold text-[var(--muted)] mb-2">
                {CATEGORY_LABELS[category] || category}
              </h2>
              <div className="flex flex-wrap gap-2">
                {predictions.map((p) => {
                  const isSelected = selectedSlugs.includes(p.slug);
                  const isDisabled = !isSelected && selectedSlugs.length >= COMPARE_LIMIT;
                  return (
                    <button
                      key={p.slug}
                      onClick={() => toggleSlug(p.slug)}
                      disabled={isDisabled}
                      aria-pressed={isSelected}
                      className={`px-3 py-1.5 text-base font-medium rounded-full border transition-all ${
                        isSelected
                          ? "border-[var(--accent)] bg-[var(--accent)]/[0.1] text-[var(--accent)]"
                          : isDisabled
                            ? "border-card dark:border-white/[0.06] text-[var(--muted)] opacity-40 cursor-not-allowed"
                            : "border-strong dark:border-white/[0.08] text-[var(--foreground)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      }`}
                    >
                      {isSelected && (
                        <span className="mr-1 inline-block w-2 h-2 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[p.category] }} />
                      )}
                      {p.title.replace(/ by \d{4}$/, "").replace(/ Across US Companies$/, "")}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

      </details>

      {/* Share link */}
      {selectedSlugs.length > 0 && (
        <div className="flex items-center gap-3">
          <button
            onClick={copyShareLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-base font-medium rounded-md bg-[var(--accent)]/[0.08] text-[var(--accent)] hover:bg-[var(--accent)]/[0.15] transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
            {copied ? "Link copied" : "Copy share link"}
          </button>
          <span aria-live="polite" className="text-sm text-[var(--muted)]">
            {selectedSlugs.length}/{COMPARE_LIMIT} selected
          </span>
        </div>
      )}

      {/* Comparison cards */}
      {selectedPredictions.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-strong dark:border-white/[0.08] rounded-lg">
          <p className="text-[var(--muted)] text-lg">
            Select predictions above to start comparing.
          </p>
        </div>
      ) : (
        <div className={`grid gap-6 ${
          selectedPredictions.length === 1
            ? "grid-cols-1 max-w-2xl"
            : "grid-cols-1 md:grid-cols-2"
        }`}>
          {selectedPredictions.map((prediction) => {
            const unitSymbol = prediction.unit.includes("%") ? "%" : "";
            const points = comparableHistory(prediction);
            const observed = points.filter((point) => point.dataType === "observed");
            const projected = points.filter((point) => point.dataType === "projected");
            const isWorkerUse = prediction.slug === "genai-work-adoption";
            const isComparableSeries = prediction.slug === BTOS_SLUG;
            const samples = observed.length && projected.length
              ? [{ label: "Observed estimates", points: observed }, { label: "Projections", points: projected }]
              : [{ label: isComparableSeries ? "Survey readings" : "Separate published estimates", points }];

            const isUS = prediction.slug === US_EMPLOYMENT_SLUG;
            const isWage = prediction.slug === WAGE_SLUG;
            const brief = isUS
              ? { title: usEmploymentTitle, finding: usEmploymentFinding, note: "Compare national observations, early-career evidence, and future scenarios separately." }
              : isWage ? { title: wageTitle, finding: "No single estimate of what AI did to typical pay", note: "Read actual earnings, advertised wages, and projections separately." } : undefined;

            return (
              <div
                key={prediction.slug}
                className="min-w-0 border border-card dark:border-white/[0.08] rounded-lg overflow-hidden"
              >
                {/* Category accent bar */}
                <div
                  className="h-1"
                  style={{ backgroundColor: CATEGORY_COLORS[prediction.category] || "#5C61F6" }}
                />

                <div className="min-w-0 p-3 sm:p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">
                        {CATEGORY_LABELS[prediction.category] || prediction.category}
                      </span>
                      <h2 className="text-xl font-bold text-[var(--foreground)] leading-tight mt-1">
                        <Link
                          href={`/predictions/${prediction.slug}`}
                          className="hover:text-[var(--accent)] transition-colors"
                        >
                          {brief?.title ?? prediction.title}
                        </Link>
                      </h2>
                    </div>
                    <button
                      onClick={() => toggleSlug(prediction.slug)}
                      className="text-[var(--muted)] hover:text-[var(--foreground)] p-1 -mr-1 -mt-1"
                      aria-label={`Remove ${brief?.title ?? prediction.title}`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>

                  {brief ? (
                    <div className="border-y border-divider py-4">
                      <p className="font-serif text-heading-sm font-bold text-heading">{brief.finding}</p>
                      <p className="my-2 text-sm text-[var(--muted)]">{brief.note}</p>
                      <Link href={`/predictions/${prediction.slug}`} className="text-sm font-semibold text-accent-text underline underline-offset-4">Read the evidence</Link>
                    </div>
                  ) : <>
                  {isWorkerUse ? (
                    <section className="border-t border-divider pt-3">
                      <h3 className="font-semibold text-heading">Reported generative AI use</h3>
                      <p className="text-sm text-[var(--muted)]">U.S. adults ages 18–64. Work use counts only employed adults.</p>
                      <AIAdoptionChart />
                    </section>
                  ) : samples.map(({ label, points }) => (
                    <section key={label} className="border-t border-divider pt-3">
                      <h3 className="font-semibold text-heading">{label}</h3>
                      <p className="text-sm text-[var(--muted)]">
                        {isComparableSeries
                          ? "U.S. employer businesses using AI in any business function; comparable question wording only."
                          : "Dots show separate study results, not changes in one measured series."}
                      </p>
                      <PredictionChart
                        history={points}
                        sources={prediction.sources}
                        selectedTiers={allTiers}
                        unit={unitSymbol}
                        overlays={isComparableSeries ? prediction.overlays : undefined}
                        category={prediction.category}
                        showTrendLine={false}
                        connectStudyPoints={isComparableSeries}
                        height={220}
                      />
                    </section>
                  ))}
                  </>}

                  {/* Meta */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-divider dark:border-white/[0.04]">
                    <span className="text-sm text-[var(--muted)]">
                      {prediction.sources.length} sources
                    </span>
                    <span className="text-sm text-[var(--muted)]">
                      {prediction.timeHorizon}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
