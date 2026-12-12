"use client";

import { useState } from "react";
import Link from "next/link";
import { EvidenceTier } from "@/lib/types";
import { getAllPredictions } from "@/lib/data-loader";
import { getSourceCountsByTier } from "@/lib/search-sources";
import TrendBrief from "./TrendBrief";
import EvidenceFilter from "@/components/EvidenceFilter";
import PredictionSummaryCard from "@/components/PredictionSummaryCard";
import ResearchFeed from "@/components/ResearchFeed";
import ScrollReveal from "@/components/ScrollReveal";

const predictions = getAllPredictions();
const tierCounts = getSourceCountsByTier();

export default function PredictionsPage() {
  const [selectedTiers, setSelectedTiers] = useState<EvidenceTier[]>([1, 2, 3, 4]);

  const displacement = predictions.filter((p) => p.category === "displacement");
  const wages = predictions.filter((p) => p.category === "wages");
  const adoption = predictions.filter((p) => p.category === "adoption");

  return (
    <div className="space-y-0">
      <header className="mb-3">
        <h1 className="publication-title">AI, jobs and pay in charts</h1>
      </header>
      <TrendBrief />
        <nav aria-label="Chart topics" className="mt-2 grid grid-cols-2 gap-x-4 text-sm font-semibold text-[var(--accent-text)] sm:flex sm:flex-wrap sm:gap-x-5 sm:text-base [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
          <a href="#displacement">Jobs</a><Link href="/predictions/labor-market-watch">Hiring vs. layoffs</Link><a href="#wages">Wages</a><a href="#adoption">AI adoption</a><a href="/research">Source library</a>
        </nav>

      {/* Evidence Filter + all prediction sections */}
      <div className="mt-6">
        <EvidenceFilter
          selectedTiers={selectedTiers}
          onChange={setSelectedTiers}
          tierCounts={tierCounts}
          sticky
        />

        {/* Job Displacement & Restructuring */}
        <section id="displacement" className="mt-10 scroll-mt-32">
          <ScrollReveal>
            <div className="mb-8 flex items-start gap-3">
              <div className="w-1 self-stretch rounded-full bg-red-400/60 shrink-0" />
              <div>
                <h2 className="text-4xl sm:text-title-sm font-extrabold tracking-tight text-[var(--foreground)]">
                  Which jobs are changing?
                </h2>
                <p className="text-lg text-[var(--muted)] mt-2 max-w-2xl">
                  Some payroll studies show a drop in employment among young workers. U.S. data haven’t established that AI caused widespread job losses. Industry forecasts describe what could happen next.
                </p>
              </div>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {displacement.map((p, i) => (
              <ScrollReveal key={p.id} delay={i * 60}>
                <PredictionSummaryCard
                  prediction={p}
                  selectedTiers={selectedTiers}
                />
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* What do workers earn? */}
        <section id="wages" className="mt-10 scroll-mt-32">
          <ScrollReveal>
            <div className="mb-8 flex items-start gap-3">
              <div className="w-1 self-stretch rounded-full bg-blue-400/60 shrink-0" />
              <div>
                <h2 className="text-4xl sm:text-title-sm font-extrabold tracking-tight text-[var(--foreground)]">
                  What do workers earn?
                </h2>
                <p className="text-lg text-[var(--muted)] mt-2 max-w-xl">
                  A job ad shows what an employer offers. Payroll records show what workers earn. Forecasts estimate how pay could change.
                </p>
              </div>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {wages.map((p, i) => (
              <ScrollReveal key={p.id} delay={i * 60}>
                <PredictionSummaryCard
                  prediction={p}
                  selectedTiers={selectedTiers}
                />
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* AI Adoption */}
        {adoption.length > 0 && (
          <section id="adoption" className="mt-10 scroll-mt-32">
            <ScrollReveal>
              <div className="mb-8 flex items-start gap-3">
                <div className="w-1 self-stretch rounded-full bg-emerald-400/60 shrink-0" />
                <div>
                  <h2 className="text-4xl sm:text-title-sm font-extrabold tracking-tight text-[var(--foreground)]">
                    Who uses AI at work?
                  </h2>
                  <p className="text-lg text-[var(--muted)] mt-2 max-w-2xl">
                    Surveys ask workers and businesses whether they use AI. Earnings calls tell us how often executives
                    talk about it. Neither tells us how many jobs people lost.
                  </p>
                </div>
              </div>
            </ScrollReveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
              {adoption.map((p, i) => (
                <ScrollReveal key={p.id} delay={i * 60}>
                  <PredictionSummaryCard
                    prediction={p}
                    selectedTiers={selectedTiers}
                  />
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}

        {/* Research Feed */}
        <section id="research-feed" className="mt-10 scroll-mt-32">
          <ResearchFeed selectedTiers={selectedTiers} />
        </section>
      </div>
    </div>
  );
}
