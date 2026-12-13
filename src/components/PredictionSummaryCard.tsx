"use client";

import Link from "next/link";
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
      aria-label={`Census BTOS same-wording series, ${points[0].date} to ${points[points.length - 1].date}: ${pct(points[0].value)} to ${pct(points[points.length - 1].value)}. See the evidence for all observations.`}>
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
      ? { title: "Are AI-exposed jobs getting harder to start in?", detail: "Some younger workers in highly exposed occupations are falling behind. Compare the payroll studies with national employment." }
      : prediction.slug === "overall-us-displacement"
        ? { title: "U.S. job displacement: data and projections", detail: "National employment data haven’t established broad AI-driven job loss. Explore those observations separately from projections through 2030." }
        : null;
  const card = evidence.headline;

  return (
    <div className="card-hover summary-card-border min-w-0 border-b border-card pb-6" ref={tilt.ref}
      onMouseMove={tilt.onMouseMove} onMouseLeave={tilt.onMouseLeave} style={tilt.style}>
      <Link href={href} className="group block">
        <h3 className="mb-2 font-serif text-2xl font-bold leading-snug text-[var(--heading)] group-hover:text-[var(--accent-text)]">
          {brief?.title ?? prediction.title}
        </h3>
      </Link>
      {brief ? <p className="text-[var(--muted)]">{brief.detail}</p> : (
        <>
          {card ? (
            <div className="mb-3">
              <p className="stat-number mt-2 text-5xl font-black leading-tight tracking-tight text-[var(--accent-text)] tabular-nums">{String(card.value).replace("-", "−")}%</p>
              <p className="max-w-prose font-semibold leading-snug text-[var(--heading)]">{card.label}</p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{card.context}</p>
              {card.source.url && <a href={card.source.url} className="mt-1 inline-block text-sm text-[var(--accent-text)] underline underline-offset-2">Original source <span className="sr-only">for {card.label}</span>↗</a>}
              <ObservedTrend points={evidence.comparable} />
            </div>
          ) : <p className="mb-3 text-[var(--muted)]">{evidence.takeaway}</p>}
          {evidence.records.length > 0 && !evidence.comparable.length && (
            <ul aria-label="Evidence on this chart after filtering" className="my-3 space-y-1 text-sm text-[var(--muted)]">
              {evidence.records.map(({ label, count }) => (
                <li key={label} className="flex items-baseline gap-2">
                  <span className="text-[var(--accent-text)]" aria-hidden="true">•</span>
                  <span>{label}: {count} chart {count === 1 ? "entry" : "entries"}</span>
                </li>
              ))}
            </ul>
          )}
          {evidence.sourceCount === 0 && <p className="text-sm text-[var(--muted)]">No sources match these evidence tiers.</p>}
          {blsTrend && <BLSTrendStrip trend={blsTrend} />}
        </>
      )}
      <Link href={href} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent-text)] hover:underline">
        Explore the evidence <span className="ml-1" aria-hidden="true">→</span>
        <span className="sr-only">: {brief?.title ?? prediction.title}</span>
      </Link>
    </div>
  );
}
