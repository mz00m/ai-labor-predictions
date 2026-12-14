"use client";

import Link from "next/link";
import { chartTitle } from "@/app/predictions/chart-copy";
import { usEmploymentTitle, usEmploymentDescription } from "@/lib/us-employment-evidence";
import { CREATIVE_SLUG } from "@/lib/creative-evidence";
import { WAGE_SLUG, wageDescription, wageTitle } from "@/lib/wage-evidence";
import type { Prediction, EvidenceTier } from "@/lib/types";
import { getBlsTrendForSlug } from "@/lib/bls-trends";
import BLSTrendStrip from "@/components/BLSTrendStrip";
import { useTilt } from "@/hooks/useTilt";
import { predictionCardEvidence } from "./prediction-card-evidence";

interface PredictionSummaryCardProps {
  prediction: Prediction;
  selectedTiers: EvidenceTier[];
}

function ObservedTrend({ points }: { points: ReturnType<typeof predictionCardEvidence>["comparable"] }) {
  if (points.length < 2) return null;
  const instants = points.map((p) => Date.parse(p.date));
  const span = instants[instants.length - 1] - instants[0];
  if (!span || !Number.isFinite(span)) return null;
  const max = Math.max(10, Math.ceil(Math.max(...points.map((p) => p.value)) / 10) * 10);
  const y = (value: number) => 66 - 54 * value / max;
  const x = (i: number) => 40 + (instants[i] - instants[0]) / span * 252;
  const pct = (value: number) => value.toFixed(1) + "%";
  const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
  return (
    <svg viewBox="0 0 316 91" role="img" className="mt-1 w-full max-w-[22rem] text-[var(--accent-text)]"
      aria-label={`U.S. employers using AI, Census survey, ${points[0].date} to ${points[points.length - 1].date}: ${pct(points[0].value)} to ${pct(points[points.length - 1].value)}.`}>
      <line x1="40" x2="292" y1="66" y2="66" stroke="currentColor" opacity=".25" />
      <line x1="40" x2="292" y1="12" y2="12" stroke="currentColor" opacity=".13" />
      <text x="0" y="16" fontSize="12" fill="currentColor">{max}%</text>
      <text x="0" y="70" fontSize="12" fill="currentColor">0%</text>
      <polyline points={points.map((p, i) => x(i) + "," + y(p.value)).join(" ")} fill="none" stroke="currentColor" strokeWidth="2.5" />
      {points.map((p, i) => <circle key={p.date} cx={x(i)} cy={y(p.value)} r={i === points.length - 1 ? 3.5 : 2} fill="currentColor" />)}
      <text x="40" y="86" fontSize="11" fill="currentColor">{month.format(instants[0])}</text>
      <text x="292" y="86" textAnchor="end" fontSize="11" fill="currentColor">{month.format(instants[instants.length - 1])}</text>
    </svg>
  );
}

export default function PredictionSummaryCard({ prediction, selectedTiers }: PredictionSummaryCardProps) {
  const tilt = useTilt(3);
  const evidence = predictionCardEvidence(prediction, selectedTiers);
  const blsTrend = selectedTiers.includes(1) ? getBlsTrendForSlug(prediction.slug) : null;
  const href = `/predictions/${prediction.slug}`;
  const brief = prediction.slug === CREATIVE_SLUG
    ? { title: prediction.title, detail: prediction.description }
    : prediction.slug === WAGE_SLUG
    ? { title: wageTitle, detail: wageDescription }
    : prediction.slug === "early-career-employment-decline"
      ? { title: chartTitle(prediction), detail: "Employment fell among young workers in jobs where AI can do the most tasks." }
      : prediction.slug === "overall-us-displacement"
        ? { title: usEmploymentTitle, detail: usEmploymentDescription }
        : null;
  const card = evidence.headline;
  const techExplainer = prediction.slug === "tech-sector-displacement" && card?.source.id === "raymond-dillon-ai-assisted-programming-2026" ? href + "#copilot-hiring" : null;

  return (
    <div className="card-hover summary-card-border min-w-0 border-b border-card pb-6" ref={tilt.ref}
      onMouseMove={tilt.onMouseMove} onMouseLeave={tilt.onMouseLeave} style={tilt.style}>
      <Link href={href} className="group block">
        <h3 className="mb-2 font-serif text-2xl font-bold leading-snug text-[var(--heading)] group-hover:text-[var(--accent-text)]">
          {brief?.title ?? chartTitle(prediction)}
        </h3>
      </Link>
      {brief ? <p className="text-[var(--muted)]">{brief.detail}</p> : (
        <>
          {card && techExplainer ? (
            <div className="mb-3">
              <p className="font-semibold leading-snug text-[var(--heading)]">One Copilot study suggests fewer technical hires, but couldn’t rule out no change.</p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">In the fourth quarter after a contract review, the estimate was 29% fewer technical hires, with a range from 61% fewer to 9% more. The study counted only quarters in which a firm made at least one technical hire.</p>
              <Link href={techExplainer} className="mt-1 inline-flex min-h-11 items-center text-sm text-[var(--accent-text)] underline underline-offset-2">See the four quarters and how the estimate was calculated</Link>
            </div>
          ) : card ? (
            <div className="mb-3">
              <p className="stat-number mt-2 text-5xl font-black leading-tight tracking-tight text-[var(--accent-text)] tabular-nums">
                <Link href={href + "#headline-evidence"} className="underline decoration-1 underline-offset-4" aria-label={"Explain " + card.value + " percent: " + card.label}>{String(card.value).replace("-", "−")}%</Link>
              </p>
              <p className="max-w-prose font-semibold leading-snug text-[var(--heading)]">{card.label}</p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{card.context}</p>
              {card.source.url && <a href={card.source.url} className="mt-1 inline-block text-sm text-[var(--accent-text)] underline underline-offset-2">Original source <span className="sr-only">for {card.label}</span>↗</a>}
              <ObservedTrend points={evidence.comparable} />
            </div>
          ) : <p className="mb-3 text-[var(--muted)]">{evidence.takeaway}</p>}

          {evidence.sourceCount === 0 && <p className="text-sm text-[var(--muted)]">No sources match your filters.</p>}
          {blsTrend && <BLSTrendStrip trend={blsTrend} />}
        </>
      )}
      <Link href={href} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent-text)] hover:underline">
        See the research <span className="ml-1" aria-hidden="true">→</span>
        <span className="sr-only">: {brief?.title ?? chartTitle(prediction)}</span>
      </Link>
    </div>
  );
}
