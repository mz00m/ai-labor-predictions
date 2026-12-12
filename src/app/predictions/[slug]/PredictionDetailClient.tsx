"use client";

import { useState, useCallback, useRef, type ReactNode } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { EvidenceTier } from "@/lib/types";
import { getPredictionBySlug } from "@/lib/data-loader";
import { getTierCounts } from "./early-career-counts";
import { detailEvidence } from "./detail-evidence";
import RelatedResearch, { StudyLink, studyFinding } from "./RelatedResearch";
import { getFreshness } from "@/lib/data-freshness";
import EvidenceFilter from "@/components/EvidenceFilter";
import { BTOS_SLUG } from "@/lib/btos-adoption";
import PredictionChart from "@/components/PredictionChart";
import AIAdoptionChart from "@/components/AIAdoptionChart";
import AdoptionLadder from "@/components/AdoptionLadder";
import SourceList from "@/components/SourceList";
import ShareCiteBar from "@/components/ShareCiteBar";
import styles from "../VisualFirst.module.css";

const MD_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Renders `[label](url)` spans in prose fields. Everything else stays literal text. */
function withLinks(text: string) {
  const parts: ReactNode[] = [];
  let cursor = 0;
  MD_LINK.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = MD_LINK.exec(text)) !== null) {
    const [full, label, href] = match;
    const start = match.index;
    if (start > cursor) parts.push(text.slice(cursor, start));
    const external = /^https?:\/\//.test(href);
    parts.push(
      external ? (
        <a
          key={start}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--accent)] hover:underline"
        >
          {label}
        </a>
      ) : (
        <Link key={start} href={href} className="text-[var(--accent)] hover:underline">
          {label}
        </Link>
      )
    );
    cursor = start + full.length;
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

const MEASURES: Record<string, string> = {
  "customer-service-automation": "How often do support teams use AI to handle a case?",
  "tech-sector-displacement": "A forecast for software developers covers only part of the tech workforce.",
  "white-collar-professional-displacement": "Projected effects on professional roles. Coverage varies across studies.",
  "healthcare-admin-displacement": "Healthcare administration and its tasks, not all healthcare jobs.",
  "education-sector-displacement": "Education support roles and tasks, not all teaching jobs.",
  "high-skill-wage-premium": "Pay differences associated with AI skills. Compare like measures.",
  "median-wage-impact": "Wage estimates differ in population, definition and time horizon.",
  "freelancer-rate-impact": "Rates in selected freelance markets, not pay for all freelancers.",
  "entry-level-wage-impact": "Pay for entry-level workers or openings, as defined by each study.",
  "workforce-ai-exposure": "Jobs or tasks judged to overlap with AI capabilities, not observed AI use.",
  "workforce-ai-use": "Observed or reported AI use. The denominator depends on the source.",
  "ai-adoption-rate": "Share of U.S. nonfarm employer businesses reporting AI use in any business function.",
  "genai-work-adoption": "Share of U.S. adults ages 18–64 reporting generative AI use. Work use counts employed adults only.",
  "ai-business-formation": "New business activity in industries studied for AI compatibility.",
  "earnings-call-ai-mentions": "Share of S&P 500 earnings calls that included any mention of AI.",
  "robots-physical-automation-displacement": "How much physical work can robots do, and what does that mean for jobs?",
};

const READING_NOTES: Record<string, string> = {
  "customer-service-automation": "Handling an interaction without an agent does not mean eliminating an agent’s job. Check which channels and interactions each source covers.",
  "tech-sector-displacement": "A shortfall relative to a comparison group is not the percentage of jobs lost. Keep studies of early-career workers separate from forecasts for all workers in technology.",
  "white-collar-professional-displacement": "Automating parts of contract review or accounting is not the same as eliminating roles. Estimates depend on which occupations and tasks are included.",
  "healthcare-admin-displacement": "Evidence that a system can code claims or assist with scheduling is not a count of eliminated jobs. Employer case studies do not represent the sector as a whole.",
  "education-sector-displacement": "AI use by students and teachers does not measure displacement of education staff. Keep adoption surveys separate from employment figures and projections.",
  "high-skill-wage-premium": "A pay gap between roles with and without AI skills is not the raise an individual worker would get from learning those skills. Posted pay and actual earnings are also distinct.",
  "median-wage-impact": "Posted pay, observed earnings and future wage scenarios answer different questions. The collection does not estimate how much AI has changed the typical worker’s pay.",
  "freelancer-rate-impact": "Hourly rates, earnings per project and project volume are different outcomes. One platform’s changes may not generalize to other platforms or to employees.",
  "entry-level-wage-impact": "A change in posted pay can reflect which jobs are advertised, not just a change in pay for the same work. Check the age or experience cutoff, the inflation adjustment and whether the source observes or projects pay.",
  "workforce-ai-exposure": "A job can be exposed because some of its tasks overlap with AI capabilities. That does not show whether a worker uses AI, whether tasks are automated or whether employment changes.",
  "workforce-ai-use": "Platform telemetry records activity among users of that platform; worker surveys estimate reported use in their sampled population. Neither tells us what share of work hours AI replaces.",
  "ai-adoption-rate": "The Census Business Trends and Outlook Survey uses the broader any-business-function question for this series. Its earlier production-only question is not directly comparable. Small changes between rounds may reflect sampling variation.",
  "genai-work-adoption": "These Real-Time Population Survey estimates are self-reports, not counts of employers using AI or measures of hours automated. Read each point with its survey date and population.",
  "ai-business-formation": "An increase in business formation in AI-compatible industries alone cannot establish that AI caused it. Check what counts as a new business and how the comparison group was constructed.",
  "earnings-call-ai-mentions": "FactSet checks whether AI was mentioned, regardless of topic. The chart shows what companies discuss with investors, not whether they deploy AI, restructure or plan layoffs.",
  "robots-physical-automation-displacement": "Robot installations count machines; forecasts of displacement and studies of local jobs count other outcomes. One cannot be converted into another without assumptions.",
};

export default function PredictionDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const prediction = getPredictionBySlug(slug);

  const [selectedTiers, setSelectedTiers] = useState<EvidenceTier[]>([1, 2, 3, 4]);
  const [highlightedSourceIds, setHighlightedSourceIds] = useState<string[]>([]);
  const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);


  const handleDotClick = useCallback((sourceIds: string[]) => {
    // Clear any existing highlight timeout
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }

    // Set highlighted sources
    setHighlightedSourceIds(sourceIds);

    // Scroll to the first matching source
    const firstSourceId = sourceIds[0];
    if (firstSourceId) {
      const el = document.getElementById(`source-${firstSourceId}`);
      if (el) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.querySelector("a")?.focus({ preventScroll: true });
        el.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "center" });
      }
    }

    // Clear highlight after 4 seconds
    highlightTimeoutRef.current = setTimeout(() => {
      setHighlightedSourceIds([]);
    }, 4000);
  }, []);

  if (!prediction) {
    return (
      <div className="text-center py-20">
        <h1 className="text-4xl font-bold text-[var(--foreground)]">
          Prediction not found
        </h1>
        <Link
          href="/"
          className="mt-4 inline-block text-[var(--accent)] font-medium hover:underline"
        >
          Back to dashboard
        </Link>
      </div>
    );
  }

  const { direct, visible, panels, related, sources } = detailEvidence(prediction, selectedTiers);
  const latestDirect = visible.reduce<(typeof visible)[number] | undefined>((latest, d) => !latest || d.date > latest.date ? d : latest, undefined);
  const showsPlot = panels.some(panel => panel.points.length > 1);
  const hasBothTypes = panels.length > 1;
  const isWorkerUse = prediction.slug === "genai-work-adoption";
  const isBtos = prediction.slug === BTOS_SLUG;
  const isCurrent = prediction.timeHorizon.toLowerCase().includes("current");
  const isSeries = prediction.aggregationMethod === "latest";
  const freshness = getFreshness(prediction.slug, visible);
  const targetYear = prediction.timeHorizon.match(/\b(20\d{2})\b/)?.[1];
  const unit = prediction.unit.includes("%") ? "%" : "";
  const contextualText = READING_NOTES[prediction.slug] ??
    "Check the population, denominator and time period for each source. An observed result is not a forecast, and a comparison alone does not establish causation.";
  const chartProps = {
    sources,
    selectedTiers,
    unit,
    onDotClick: handleDotClick,
    category: prediction.category,
  };
  const measure = MEASURES[prediction.slug] ?? (hasBothTypes
    ? "Observations and projections are shown separately. They don’t answer the same question."
    : isSeries
      ? "Measurements from successive source releases."
      : `Each dot is a separate study estimate${targetYear ? `; target horizon: ${targetYear}` : ""}.`);

  return (
    <article className={styles.detail}>
      <header className={styles.heading}>
        <nav aria-label="Breadcrumb"><Link href="/predictions">← Research charts</Link></nav>
        <h1 className="publication-title">{prediction.title}</h1>
      </header>

      <section aria-label="Chart and controls" className={styles.plot} id="chart">
        <p className={styles.measure}>
          {measure}
          {showsPlot && freshness.throughLabel && <span data-stale={freshness.stale}> · {isCurrent || isSeries ? "Through" : hasBothTypes ? "Latest observation" : "Latest chart point"} {freshness.throughLabel}</span>}
        </p>
        {isWorkerUse ? (
          <AIAdoptionChart />
        ) : !panels.length ? (
          <p className={styles.note}>{direct.length
            ? "No chart points match these filters."
            : "These sources measure different things. They don’t give us a reliable job-loss estimate."}</p>
        ) : panels.map(({ kind, points }) => (
          <div key={kind}>
            {(hasBothTypes || points.length === 1) && (
              <h2 className={styles.panelTitle}>{kind === "observed" ? "What researchers found" : "What forecasters expect"}</h2>
            )}
            {points.length === 1 ? (
              <div className={styles.reading}>
                <p>{studyFinding(points[0], slug, unit)}</p>
                {sources.filter(s => points[0].sourceIds.includes(s.id)).map(source =>
                  <StudyLink key={source.id} source={source} highlight={handleDotClick} />
                )}
              </div>
            ) : (
              <PredictionChart {...chartProps} history={points}
                showTrendLine={isSeries} connectStudyPoints={isSeries} height={hasBothTypes ? 280 : 310} />
            )}
          </div>
        ))}
        <div className={styles.plotFooter}>
          {showsPlot && <p>{isBtos ? "This chart covers AI use in any business function. Earlier surveys asked only about production." : isWorkerUse
              ? "Hollow dots mark older readings estimated from the tracker chart."
              : "Select a point to see its source. Dates show when researchers measured or published the result."}</p>}
          <a href="#sources">See {sources.length} {sources.length === 1 ? "source" : "sources"} ↓</a>
        </div>
        {!isWorkerUse && (
          <details className={styles.disclosure}>
            <summary>Filter by evidence tier{selectedTiers.length < 4 && ` (${selectedTiers.length} selected)`}</summary>
            <EvidenceFilter selectedTiers={selectedTiers} onChange={setSelectedTiers} tierCounts={getTierCounts(prediction.sources)} />
          </details>
        )}
      </section>

      {prediction.disclaimer && (
        <aside className={styles.note} aria-label="Important chart caveat">{withLinks(prediction.disclaimer)}</aside>
      )}

      {!isWorkerUse && <RelatedResearch slug={slug} entries={related} highlight={handleDotClick} />}

      {isBtos && <AdoptionLadder />}

      <details className={styles.disclosure}>
        <summary>{showsPlot ? "How to read this chart" : "How to read the evidence"}</summary>
        <div className={styles.reading}>
          <p>{contextualText}</p>

          <Link href="/methodology">Read the full methodology</Link>
        </div>
      </details>

      <section id="sources" className={`${styles.anchor} [overflow-wrap:anywhere] [&_.source-meta]:flex-wrap`}>
        <SourceList sources={sources} selectedTiers={selectedTiers} highlightedSourceIds={highlightedSourceIds} overlays={prediction.overlays} />
      </section>

      <ShareCiteBar slug={prediction.slug} title={prediction.title} value={isSeries ? latestDirect?.value : undefined} unit={prediction.unit} sourceCount={prediction.sources.length} timeHorizon={prediction.timeHorizon} />

      <p className={styles.measure}><Link href="/suggest">Suggest a missing source</Link>{" · "}<Link href="/task-visualizer">Compare tasks by occupation</Link></p>

      {/* Market Links */}
      {prediction.marketIds && (
        <>
          <div className="border-t border-card" />
          <section>
            <h3 className="text-base font-bold uppercase tracking-widest text-[var(--muted)] mb-4">
              Live Prediction Markets
            </h3>
            <div className="flex gap-4 flex-wrap">
              {prediction.marketIds.metaculus && (
                <a
                  href={`https://www.metaculus.com/questions/${prediction.marketIds.metaculus}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-md font-semibold text-[var(--accent)] hover:underline"
                >
                  Metaculus
                </a>
              )}
              {prediction.marketIds.polymarket && (
                <a
                  href={`https://polymarket.com/event/${prediction.marketIds.polymarket}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-md font-semibold text-[var(--accent)] hover:underline"
                >
                  Polymarket
                </a>
              )}
              {prediction.marketIds.kalshi && (
                <a
                  href={`https://kalshi.com/markets/${prediction.marketIds.kalshi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-md font-semibold text-[var(--accent)] hover:underline"
                >
                  Kalshi
                </a>
              )}
            </div>
          </section>
        </>
      )}

    </article>
  );
}
