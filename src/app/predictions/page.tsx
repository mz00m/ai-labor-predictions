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
        <h1 className="publication-title">AI and work: research charts</h1>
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
                  Job Displacement &amp; Restructuring
                </h2>
                <p className="text-lg text-[var(--muted)] mt-2 max-w-2xl">
                  The national data haven’t established broad job loss tied to AI. Some early-career groups look weaker.
                  Read sector forecasts separately from measured changes in employment.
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

        {/* Wage Impact */}
        <section id="wages" className="mt-10 scroll-mt-32">
          <ScrollReveal>
            <div className="mb-8 flex items-start gap-3">
              <div className="w-1 self-stretch rounded-full bg-blue-400/60 shrink-0" />
              <div>
                <h2 className="text-4xl sm:text-title-sm font-extrabold tracking-tight text-[var(--foreground)]">
                  Wage Impact
                </h2>
                <p className="text-lg text-[var(--muted)] mt-2 max-w-xl">
                  What workers earn, what job ads offer, and what models project are three different things.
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
                    AI Adoption
                  </h2>
                  <p className="text-lg text-[var(--muted)] mt-2 max-w-2xl">
                    Worker surveys, firm adoption and executive mentions measure different things.
                    None of them measures job loss.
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
