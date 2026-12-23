"use client";

import NewFirms from "@/components/growth/NewFirms";
import { useState, useCallback, useRef, type ReactNode } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { EvidenceTier } from "@/lib/types";
import { getPredictionBySlug } from "@/lib/data-loader";
import { getTierCounts } from "./early-career-counts";
import { detailEvidence } from "./detail-evidence";
import RelatedResearch, { StudyLink } from "./RelatedResearch";
import StudyRows from "./StudyRows";
import ForecastHistory from "./ForecastHistory";
import { forecastHistories } from "./forecast-history";
import { predictionCardEvidence } from "@/components/prediction-card-evidence";
import { HeadlineEvidence } from "./TechEvidence";
import { CopilotHiring, SoftwareForecastPlot, isSoftwareForecast } from "./TechEvidence";
import { COPILOT_SOURCE_ID } from "./copilot-hiring";
import BtosTable from "./BtosTable";
import { getFreshness } from "@/lib/data-freshness";
import EvidenceFilter from "@/components/EvidenceFilter";
import { BTOS_SLUG } from "@/lib/btos-adoption";
import PredictionChart from "@/components/PredictionChart";
import AIAdoptionChart from "@/components/AIAdoptionChart";
import AdoptionLadder from "@/components/AdoptionLadder";
import SourceList from "@/components/SourceList";
import ShareCiteBar from "@/components/ShareCiteBar";
import { chartTitle, MEASURES } from "../chart-copy";
import styles from "../VisualFirst.module.css";

const surveyDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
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

const READING_NOTES: Record<string, string> = {
  "customer-service-automation": "An agent may handle more complex cases when AI answers routine questions.",
  "tech-sector-displacement": "The forecast covers software and web developers, programmers and testers. The hiring studies below cover different groups of tech workers.",
  "healthcare-admin-displacement": "Software can type up a doctor’s notes. A medical records specialist may still need to check them.",
  "education-sector-displacement": "Schools may hire more teachers even as they automate office work.",
  "financial-services-displacement": "A bank employs many people besides financial specialists. Financial specialists also work outside banks.",
  "high-skill-wage-premium": "Jobs that require AI skills may also require more experience. Learning one skill alone won’t guarantee a raise.",
  "freelancer-rate-impact": "Monthly earnings depend on how many projects a freelancer wins and what each one pays.",
  "entry-level-wage-impact": "The studies compare different groups, including graduates in different majors and junior versus experienced staff.",
  "workforce-ai-exposure": "AI might help an accountant check receipts. That alone could put the job in a study’s count.",
  "ai-adoption-rate": "The Census Bureau now counts any business use, including office work. Earlier surveys only counted production.",
  "genai-work-adoption": "The survey counts people who say they used AI. It can’t tell us how many hours they saved.",
  "ai-business-formation": "A business can register without hiring anyone. Other changes in the industry could also explain the growth.",
  "earnings-call-ai-mentions": "FactSet counts even a single mention, including questions from investors.",
  "robots-physical-automation-displacement": "Counting new robots can’t tell us how many people a company hired or let go.",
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
          Back to JobsData
        </Link>
      </div>
    );
  }

  const { direct, visible, panels, related, sources, isSeries } = detailEvidence(prediction, selectedTiers);
  const latestDirect = visible.reduce<(typeof visible)[number] | undefined>((latest, d) => !latest || d.date > latest.date ? d : latest, undefined);
  const softwareForecasts = slug === "tech-sector-displacement" ? visible.filter(isSoftwareForecast) : [];
  const showsSoftwarePlot = softwareForecasts.length > 1;
  const showsPlot = isSeries && visible.length > 1;
  const headline = predictionCardEvidence(prediction, selectedTiers).headline;
  const financeHistory = slug === "financial-services-displacement" && selectedTiers.includes(2);
  const robots = sources.find(s => s.id === "ifr-world-robotics-2026");
  const isWorkerUse = prediction.slug === "genai-work-adoption";
  const isBtos = prediction.slug === BTOS_SLUG;
  const earlierCalls = slug === "earnings-call-ai-mentions" ? prediction.history.filter(p =>
    p.date < "2026-03-11" && selectedTiers.includes(p.evidenceTier) && !p.isProxy) : [];
  const freshness = getFreshness(prediction.slug, visible);
  const unit = prediction.unit.includes("%") ? "%" : "";
  const contextualText = READING_NOTES[slug];
  const chartProps = {
    sources,
    selectedTiers,
    unit,
    onDotClick: handleDotClick,
    category: prediction.category,
  };
  const measure = direct.length === 1 || isWorkerUse || isBtos ? undefined : MEASURES[slug];

  return (
    <article className={styles.detail}>
      <header className={styles.heading}>
        <nav aria-label="Breadcrumb"><Link href="/predictions">← Research charts</Link></nav>
        <h1 className="publication-title">{chartTitle(prediction)}</h1>
      </header>

      <section aria-label="Chart and controls" className={styles.plot} id="chart">
        {isBtos && latestDirect?.referenceStart && (
          <div className="mb-3 max-w-2xl text-md text-slate-700">
            <p><strong className="text-heading text-[var(--heading)]">{latestDirect.value.toFixed(1)}%</strong> of U.S. nonfarm employers used AI in at least one business function during the two weeks ending {surveyDate.format(new Date(latestDirect.date))}.</p>
            {latestDirect.publishedOn && <p className={styles.measure}>Census Bureau · Published {surveyDate.format(new Date(latestDirect.publishedOn))}
              {freshness.stale && <span data-stale="true"> · Check for a newer release</span>}
            </p>}
          </div>
        )}
        {measure && <p className={styles.measure}>
          {measure}
          {showsPlot && freshness.throughLabel && <span data-stale={freshness.stale}> · Through {freshness.throughLabel}</span>}
        </p>}
        {slug === "tech-sector-displacement" && sources.some(source => source.id === COPILOT_SOURCE_ID) && <CopilotHiring />}
        {headline && slug !== "tech-sector-displacement" && (
          <HeadlineEvidence headline={headline} highlight={handleDotClick} />
        )}
        {financeHistory && <ForecastHistory {...forecastHistories["financial-services-displacement"]} />}
        {isWorkerUse ? (
          <AIAdoptionChart />
        ) : robots ? (
          <div className={styles.reading}>
            <h2 className={styles.panelTitle}>Factories installed over 600,000 new robots in 2025</h2>
            <p>That was an 11% increase worldwide from 2024. Factories had 5 million industrial robots in operation by the end of 2025. These counts tell us little about how many people the factories employed.</p>
            <StudyLink source={robots} highlight={handleDotClick} />
          </div>
        ) : !panels.length ? (
          <p className={styles.note}>{direct.length
            ? "No chart points match these filters."
            : "These studies don’t tell us how many jobs will disappear."}</p>
        ) : panels.map(({ kind, points: panelPoints }) => {
          const points = showsSoftwarePlot ? panelPoints.filter(point => !isSoftwareForecast(point)) : financeHistory ? panelPoints.filter(point => !point.sourceIds.includes("metaculus-labor-hub-2026")) : panelPoints;
          return (
          <div key={kind}>
            {showsSoftwarePlot && kind === "projected" && <SoftwareForecastPlot points={softwareForecasts} sources={sources} highlight={handleDotClick} />}
            {points.length > 0 && !isSeries && (
              <h2 className={styles.panelTitle}>{kind === "observed" ? "Study findings"
                : slug === "workforce-ai-exposure" ? "What models estimate" : "Forecasts"}</h2>
            )}
            {points.length === 0 ? null : !isSeries || points.length === 1 ? (
              <StudyRows points={points} slug={slug} sources={sources} highlight={handleDotClick} />
            ) : (
              <PredictionChart {...chartProps} history={points}
                showTrendLine={false} connectStudyPoints hasSeparateTable={isBtos} height={310} />
            )}
          </div>
          );
        })}
        <div className={styles.plotFooter}>
          {showsPlot && <p>{isBtos ? "The Census Bureau broadened its question in November 2025." : isWorkerUse
              ? "In November the standard error was 1.02 percentage points for work use and 0.98 points for any use. These figures describe uncertainty in each estimate."
              : "Select a dot to see the source."}</p>}
          <a href="#sources">See {sources.length} {sources.length === 1 ? "source" : "sources"} ↓</a>
        </div>
        {isBtos && selectedTiers.includes(1) && <BtosTable />}
        {earlierCalls.length > 0 && (
          <details className={styles.disclosure}>
            <summary>Earlier estimates using 500 companies as the denominator</summary>
            <p className={styles.measure}>Through Q3 2025 we divided the number of calls mentioning AI by 500. Starting in Q4 2025, FactSet reports the share of companies’ actual calls. Only those later figures appear on the line.</p>
            <ol className="mt-2 divide-y divide-[var(--publication-rule)]">
              {earlierCalls.map(point => {
                const source = sources.find(s => point.sourceIds.includes(s.id));
                return source && <li key={point.date} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>{point.date} · {point.value}%</span>
                  <StudyLink source={source} highlight={handleDotClick} />
                </li>;
              })}
            </ol>
          </details>
        )}
        {!isWorkerUse && (
          <details className={styles.disclosure}>
            <summary>Filter sources{selectedTiers.length < 4 && ` (${selectedTiers.length} selected)`}</summary>
            <EvidenceFilter selectedTiers={selectedTiers} onChange={setSelectedTiers} tierCounts={getTierCounts(prediction.sources)} />
          </details>
        )}
      </section>

      {slug === "ai-business-formation" ? (
        <>
          <NewFirms />
          <Link className="font-semibold text-accent-text underline" href="/growth#ai">How founders used AI and which firms hired more →</Link>
        </>
      ) : prediction.category === "displacement" ? (
        <nav aria-label="Job growth research" className="flex flex-wrap gap-x-6 border-y border-divider py-2 font-semibold text-accent-text underline [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
          <Link href="/jobs#growing">Which jobs are growing?</Link>
          <Link href="/growth#hiring">Who’s hiring?</Link>
          <Link href="/growth#firms">Jobs at new firms</Link>
        </nav>
      ) : null}

      {slug === "tech-sector-displacement" && <p className="text-sm"><Link className="font-semibold text-accent-text underline underline-offset-4" href="/productivity#software-bottlenecks">See how software output, review time and headcount changed in the revised Chen &amp; Stratton study.</Link></p>}
      <RelatedResearch slug={slug} entries={related} highlight={handleDotClick} />

      {isBtos && <AdoptionLadder />}

      <details className={styles.disclosure}>
        <summary>{showsPlot ? "How to read this chart" : "How to read the evidence"}</summary>
        <div className={styles.reading}>
          {contextualText && <p>{contextualText}</p>}
          {prediction.disclaimer && <p>{withLinks(prediction.disclaimer)}</p>}

          <Link href="/methodology">How we check the data</Link>
        </div>
      </details>

      <section id="sources" className={`${styles.anchor} [overflow-wrap:anywhere] [&_.source-meta]:flex-wrap`}>
        <SourceList sources={sources} selectedTiers={selectedTiers} highlightedSourceIds={highlightedSourceIds} overlays={prediction.overlays} />
      </section>

      <ShareCiteBar slug={prediction.slug} title={chartTitle(prediction)} value={isSeries ? latestDirect?.value : undefined} unit={prediction.unit} sourceCount={prediction.sources.length} timeHorizon={prediction.timeHorizon} />

      <p className={styles.measure}><Link href="/suggest">Suggest a missing source</Link>{" · "}<Link href="/task-visualizer">Find my job</Link></p>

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
