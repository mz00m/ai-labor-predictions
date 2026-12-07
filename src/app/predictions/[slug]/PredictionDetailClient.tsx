"use client";

import { useState, useCallback, useRef, type ReactNode } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { EvidenceTier } from "@/lib/types";
import { getPredictionBySlug } from "@/lib/data-loader";
import { getSourceCountsByTier } from "@/lib/search-sources";
import { computeAggregate } from "@/lib/prediction-stats";
import { getFreshness } from "@/lib/data-freshness";
import TaskExplorerLink from "@/components/TaskExplorerLink";
import EvidenceFilter from "@/components/EvidenceFilter";
import { BTOS_SLUG, comparableHistory } from "@/lib/btos-adoption";
import PredictionChart from "@/components/PredictionChart";
import AIAdoptionChart from "@/components/AIAdoptionChart";
import AdoptionLadder from "@/components/AdoptionLadder";
import SourceList from "@/components/SourceList";
import AgeWeightedMethodology from "@/components/AgeWeightedMethodology";
import ShareCiteBar from "@/components/ShareCiteBar";
import DragTimeline from "@/components/delights/DragTimeline";
import styles from "../VisualFirst.module.css";


const tierCounts = getSourceCountsByTier();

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

const CONTEXT_MAP: Record<string, (v: number) => string> = {
  "customer-service-automation": (v) =>
    `${v}% of all customer service interactions (phone calls, chat messages, emails) will likely be handled by AI without a human agent ever getting involved. This doesn't mean ${v}% of CS jobs disappear, since the remaining interactions may need more skilled human agents, but headcount reductions are widely expected. Unlike software or creative work, customer service demand is relatively inelastic: consumers don't want more support interactions at lower prices. This makes displacement more likely than demand expansion in this sector.`,
  "tech-sector-displacement": (v) =>
    `The sector-wide average of ${v > 0 ? "+" : ""}${Number.isInteger(v) ? v : v.toFixed(1)}% obscures a K-shaped labor market split. Employment of workers aged 22-25 in the most AI-exposed occupations, software development among them, stands 19% below where it would be had it kept pace with less-exposed peers, while experienced workers show no comparable gap (Brynjolfsson, Chandar, Chen, Aug 2026 revision, ADP payroll data through June 2026). The primary mechanism is not mass layoffs but evaporated entry points: firms froze junior hiring as senior developers absorbed routine tasks with AI coding tools. Corroborating signals include a 30% drop in tech internships (Handshake), 25% fewer entry-level tech postings (SignalFire), and CS graduate unemployment at 7.2% vs. 4.5% for all graduates (ACS 2024). Meanwhile, BLS projects overall software developer employment to grow 10% over 2025-35 (Employment Projections, Aug 2026), but the gains are concentrating among experienced workers who can effectively leverage AI. Note: Software has among the highest demand elasticity of any sector. When coding costs fall, firms fund projects that were previously unviable, potentially creating net new engineering roles even as per-project headcount shrinks.`,
  "white-collar-professional-displacement": (v) =>
    `An estimated ${v}% of white-collar professional roles in law, accounting, and finance could be displaced by 2030. LLMs can now perform contract review, financial analysis, and audit procedures at near-professional quality. The Big Four accounting firms have all announced significant restructuring plans citing AI-driven productivity. Junior and mid-level roles are most exposed, while senior advisory work remains largely protected.`,
  "creative-industry-displacement": (v) =>
    `${v}% of creative roles in design, writing, and marketing are projected to be eliminated or fundamentally restructured by generative AI. Freelance platforms like Upwork and Fiverr have already reported 20-30% declines in traditional creative gig volume. The impact is bifurcated: AI-augmented creative professionals see higher demand, while those performing routine creative tasks face steep displacement. There is a countervailing force here. Bespoke creative work (custom video, illustration, copywriting) was previously unaffordable for most SMBs. Lower production costs may expand the total addressable market for creative services, partially offsetting displacement in commoditized creative work.`,
  "healthcare-admin-displacement": (v) =>
    `${v}% of healthcare administrative roles (medical coding, billing, claims processing, scheduling, and prior authorization) are on track to be automated by AI. Healthcare administration accounts for roughly 30% of US healthcare employment and over $265B in annual costs. AI coding achieves 95% accuracy, and CMS rules now permit AI-assisted prior authorization, accelerating adoption. Corporate signals are emerging. Trinity Health cut 10.5% of revenue cycle staff across 92 hospitals in 15 states (Jan 2026), and Revere Health eliminated 177 billing/coding positions after adopting AI-driven claims processing. Medical coding automation is projected to reach 40%+ by 2025, with hospital AI billing adoption surging from 36% to 61% in a single year (NCBI). However, healthcare's chronic labor shortages may absorb much of the displacement through attrition rather than layoffs.`,
  "education-sector-displacement": (v) =>
    `${v}% of education support roles could be displaced by AI. This includes tutoring, grading, content creation, and administration, but notably not core teaching, which remains among the least automatable occupations. The collapse of companies like Chegg (subscribers down 50% due to ChatGPT) shows how quickly AI can disrupt adjacent education services even while classroom teaching persists. AI adoption in education is high: 92% of students use AI tools (up from 66% in 2024), 60% of teachers report using AI, and 93% of higher education staff expect to expand AI use (Ellucian). However, research consistently frames AI as augmenting educators rather than replacing them. The 33,000 higher education jobs eliminated in 2025 (BLS) were primarily driven by federal funding policy, not AI. Direct AI-specific displacement estimates remain unusually sparse for this sector. SHRM found education has the lowest automation rate of any sector at just 7.3%.`,
  "high-skill-wage-premium": (v) =>
    `Workers with strong AI and machine learning skills currently earn about ${v}% more than the median worker in comparable roles. This "AI premium" reflects both scarcity of talent and the outsized productivity gains AI-skilled workers deliver. A rising premium signals that AI skills are becoming more, not less, valuable.`,
  "median-wage-impact": (v) =>
    `Real (inflation-adjusted) median wages are projected to ${v < 0 ? "fall" : "rise"} by ${Math.abs(v)}% by 2030 due to AI. This combines two offsetting forces: productivity gains (which push wages up) and displacement of mid-skill tasks (which pushes wages down). The net effect is currently estimated to be ${v < 0 ? "negative" : "positive"} for the typical worker.`,
  "freelancer-rate-impact": (v) =>
    `Average freelancer hourly rates in AI-exposed categories have ${v < 0 ? "dropped" : "increased"} ${Math.abs(v)}% since ChatGPT launched. Writing, translation, graphic design, and data work are hardest hit. This is an important leading indicator because freelancers feel labor market shifts 12-18 months before salaried workers. They lack the institutional buffer of employment contracts and are directly exposed to market pricing.`,
  "entry-level-wage-impact": (v) =>
    `Real wages for entry-level positions (0-2 years experience) across knowledge-work industries are projected to ${v < 0 ? "decline" : "increase"} ${Math.abs(v)}% by 2030. Entry-level workers are hit hardest because 35% of junior-role tasks are within current AI capability vs. 18% for senior roles. The traditional career ladder, where you learn by doing routine work, is being compressed as AI handles those learning-stage tasks.`,
  "workforce-ai-exposure": (v) =>
    `An estimated ${v}% of US jobs have significant task overlap with current AI capabilities. This is an exposure measure, not a displacement count. It describes what AI could theoretically do, not what has actually happened. The gap between exposure and actual displacement has been wide: while exposure estimates have risen from 25% to nearly 50%, observed macro job losses attributable to AI remain near zero. Exposure is a precondition for displacement, not a guarantee of it.`,
  "workforce-ai-use": (v) =>
    `An estimated ${v}% of US workers have AI observed doing some part of their actual work. This is the measured counterpart to exposure: platform telemetry and nationally representative worker surveys, rather than capability mapping. The number is sensitive to where the threshold sits. Requiring AI to touch at least a quarter of a job's tasks yields 49%; counting any observed coverage at all yields about 70%. Reach has run well ahead of depth: AI shows up somewhere in occupations covering 88% of US employment, but the median occupation with any use runs it on only 21% of its tasks.`,
  "ai-adoption-rate": (v) =>
    `${v}% of U.S. nonfarm employer businesses reported using AI in at least one business function during November 2–15, 2026. That compares with 25.0% in the prior survey window; sampling uncertainty does not support reading the difference as a decline. The chart starts with the broader question introduced in November 2025. The old production-only question is not directly comparable.`,
  "genai-work-adoption": (v) =>
    `In August 2026, ${v}% of employed U.S. adults ages 18–64 reported using generative AI for work. That was down from 45.2% in May, but above 37.4% the previous August. These are estimates from the Real-Time Population Survey; they do not measure hours automated or employer adoption.`,
  "ai-business-formation": (v) =>
    `New firm creation in AI-compatible industries has increased an estimated ${v}% since ChatGPT's release in late 2022. The strongest causal evidence comes from Marchesi & Tang (2025, U of Chicago Booth), who use a difference-in-differences design exploiting variation in industry-level AI compatibility. The mechanism is reduced cost of experimentation: AI tools lower the barrier to testing business ideas, disproportionately benefiting high-ability entrepreneurs. Solo-founder share of new startups has risen from 23.7% to 36.3% over the same period (Carta). Notably, these new AI-era firms survive at higher rates and grow faster than peers, suggesting this is quality entrepreneurship, not noise.`,
  "earnings-call-ai-mentions": (v) =>
    `${v}% of S&P 500 companies now mention AI in the context of workforce, efficiency, or restructuring on their quarterly earnings calls. This is up from just 8% before ChatGPT launched in late 2022. Companies that discuss AI + workforce on calls subsequently show headcount growth 3.2 percentage points lower than non-mentioners. This is an early signal of what companies are planning: it tells you what executives intend before the layoffs and restructuring actually happen.`,
  "robots-physical-automation-displacement": (v) =>
    `An estimated ${v}% of jobs involving primarily physical and manual tasks are projected to be displaced by industrial robots, warehouse automation, and other physical AI systems by 2030. Unlike software AI which disrupts cognitive work, physical automation targets manufacturing, logistics, food service, and extraction industries. The pace is constrained by hardware costs: current industrial robots cost $150-500K per unit, and McKinsey estimates mass adoption requires costs to fall to $20-50K. Global robot installations topped 600K units in 2025, up 11%, with about 5M robots now operational worldwide (IFR World Robotics 2026). Acemoglu & Restrepo's foundational research found each robot per thousand workers displaces about 6 jobs, but also generates productivity gains that partially offset losses.`,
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
        el.scrollIntoView({ behavior: "smooth", block: "center" });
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

  const agg = computeAggregate(prediction, selectedTiers);

  const observedHistory = prediction.history.filter((d) => d.dataType === "observed");
  const projectedHistory = prediction.history.filter((d) => d.dataType === "projected");
  const hasBothTypes = observedHistory.length > 0 && projectedHistory.length > 0;
  const isWorkerUse = prediction.slug === "genai-work-adoption";
  const isBtos = prediction.slug === BTOS_SLUG;
  const isCurrent = prediction.timeHorizon.toLowerCase().includes("current");
  const isSeries = prediction.aggregationMethod === "latest";
  const freshness = getFreshness(prediction.slug, comparableHistory(prediction));
  const targetYear = prediction.timeHorizon.match(/\b(20\d{2})\b/)?.[1];
  const targetDate = targetYear ? `${targetYear}-01-01` : undefined;
  const unit = prediction.unit.includes("%") ? "%" : "";
  const contextualText = CONTEXT_MAP[prediction.slug]?.(agg.mean) ?? prediction.description;
  const chartProps = {
    sources: prediction.sources,
    selectedTiers,
    unit,
    overlays: prediction.overlays,
    onDotClick: handleDotClick,
    category: prediction.category,
  };
  const measure = isWorkerUse
    ? "Share of U.S. adults ages 18–64 reporting generative AI use. Work use counts employed adults only."
    : isBtos
      ? "Share of U.S. employer businesses reporting AI use in any business function."
      : hasBothTypes
        ? "Observations and projections are shown separately. They don’t answer the same question."
        : isSeries
          ? prediction.description.split(/(?<=\.)\s/)[0]
          : `Each dot is a separate study estimate${targetYear ? `; target horizon: ${targetYear}` : ""}.`;

  return (
    <article className={styles.detail}>
      <header className={styles.heading}>
        <nav aria-label="Breadcrumb"><Link href="/predictions">← Research charts</Link></nav>
        <h1 className="publication-title">{prediction.title}</h1>
      </header>

      <section aria-label="Chart and controls" className={styles.plot} id="chart">
        <p className={styles.measure}>
          {measure}
          {freshness.throughLabel && <span data-stale={freshness.stale}> · {isCurrent || isSeries ? "Through" : "Latest source:"} {freshness.throughLabel}</span>}
        </p>
        {isWorkerUse ? (
          <AIAdoptionChart />
        ) : hasBothTypes ? (
          <>
            <h2 className={styles.panelTitle}>What has been measured</h2>
            <PredictionChart {...chartProps} history={observedHistory} showTrendLine={false} connectStudyPoints={false} height={280} />
            <h2 className={styles.panelTitle}>What researchers project{targetYear && ` for ${targetYear}`}</h2>
            <PredictionChart {...chartProps} history={projectedHistory} showTrendLine={false} connectStudyPoints={false} targetDate={targetDate} height={300} />
          </>
        ) : (
          <PredictionChart {...chartProps} history={comparableHistory(prediction)} showTrendLine={isSeries} connectStudyPoints={isSeries} height={310} />
        )}
        <div className={styles.plotFooter}>
          <p>{isBtos ? "Same survey wording throughout; older production-only responses are excluded." : isWorkerUse
              ? "Hollow dots mark older readings estimated from the tracker chart."
              : "Select a point to find its source. Horizontal position is the publication or observation date."}</p>
          <a href="#sources">See sources ↓</a>
        </div>
        {!isWorkerUse && (
          <details className={styles.disclosure}>
            <summary>Filter the chart by evidence tier{selectedTiers.length < 4 && ` (${selectedTiers.length} selected)`}</summary>
            <EvidenceFilter selectedTiers={selectedTiers} onChange={setSelectedTiers} tierCounts={tierCounts} />
            {agg.tierFallback && <p className={styles.measure}>No points match the current filter for the summary estimate.</p>}
          </details>
        )}
      </section>

      {prediction.disclaimer && (
        <aside className={styles.note} aria-label="Important chart caveat">{withLinks(prediction.disclaimer)}</aside>
      )}

      {isBtos && <AdoptionLadder />}

      <details className={styles.disclosure}>
        <summary>How to read this chart</summary>
        <div className={styles.reading}>
          <p>{contextualText}</p>
          {prediction.slug === "tech-sector-displacement" && <AgeWeightedMethodology />}
          {!isSeries && !hasBothTypes && !agg.tierFallback && targetYear && (
            <div className="flex flex-wrap items-center gap-4">
              <span>Explore the range of estimates:</span>
              <DragTimeline targetYear={Number(targetYear)} min={agg.min} max={agg.max} mean={agg.mean} unit={unit} />
            </div>
          )}
          {prediction.slug === "creative-industry-displacement" && (
            <TaskExplorerLink placement="creative-displacement" className="font-semibold text-[var(--accent-text)] underline underline-offset-4">
              Compare tasks by occupation →
            </TaskExplorerLink>
          )}
          <Link href="/methodology">Read the full methodology</Link>
        </div>
      </details>

      <section id="sources" className={styles.anchor}>
        <SourceList sources={prediction.sources} selectedTiers={selectedTiers} highlightedSourceIds={highlightedSourceIds} overlays={prediction.overlays} />
      </section>

      <ShareCiteBar slug={prediction.slug} title={prediction.title} value={isSeries ? agg.mean : undefined} unit={prediction.unit} sourceCount={prediction.sources.length} timeHorizon={prediction.timeHorizon} />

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
