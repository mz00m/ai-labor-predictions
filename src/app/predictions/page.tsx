"use client";

import GrowthSnapshot from "@/components/growth/GrowthSnapshot";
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

  const sections = [
    { id: "displacement", title: "Which jobs are changing?", accent: "bg-red-400/60" },
    { id: "wages", title: "What do workers earn?", accent: "bg-blue-400/60" },
    { id: "adoption", title: "Who uses AI at work?", accent: "bg-emerald-400/60" },
    { id: "exposure", title: "Which tasks could AI change?", accent: "bg-violet-400/60" },
    { id: "signals", title: "What are companies saying?", accent: "bg-indigo-400/60" },
  ] as const;

  return (
    <div className="space-y-0">
      <header className="mb-3">
        <h1 className="publication-title">AI, jobs and pay in charts</h1>
      </header>
      <GrowthSnapshot />
      <TrendBrief />
        <nav aria-label="Chart topics" className="mt-2 grid grid-cols-2 gap-x-4 text-sm font-semibold text-[var(--accent-text)] sm:flex sm:flex-wrap sm:gap-x-5 sm:text-base [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
          <Link href="/reality-check">AI jobs reality check</Link>
          <a href="#displacement">Jobs and AI</a>
          <Link href="/jobs#growing">Growing jobs</Link>
          <Link href="/growth#firms">New firms</Link>
          <a href="#wages">Wages</a>
          <a href="#adoption">AI use</a>
          <a href="#exposure">Tasks</a>
          <a href="#signals">Earnings calls</a>
          <Link href="/compare">Compare charts</Link>
          <Link href="/predictions/labor-market-watch">Hiring vs. layoffs</Link>
          <Link href="/track-record">Check past forecasts</Link>
          <Link href="/companies">Companies</Link>
          <Link href="/research">Research library</Link>
        </nav>

      {/* Evidence Filter + all prediction sections */}
      <div className="mt-6">
        <EvidenceFilter
          selectedTiers={selectedTiers}
          onChange={setSelectedTiers}
          tierCounts={tierCounts}
          sticky
        />

        {sections.map(({ id, title, accent }) => {
          const group = predictions.filter(p => p.category === id);
          return (
            <section key={id} id={id} className="mt-10 scroll-mt-32">
              <ScrollReveal>
                <div className="mb-6 flex items-start gap-3">
                  <div className={`w-1 self-stretch rounded-full shrink-0 ${accent}`} />
                  <h2 className="text-4xl sm:text-title-sm font-bold tracking-tight text-[var(--foreground)]">
                    {title}
                  </h2>
                </div>
              </ScrollReveal>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                {group.map((p, i) => (
                  <ScrollReveal key={p.id} delay={i * 60}>
                    <PredictionSummaryCard prediction={p} selectedTiers={selectedTiers} />
                  </ScrollReveal>
                ))}
              </div>
            </section>
          );
        })}

        {/* Research Feed */}
        <section id="research-feed" className="mt-10 scroll-mt-32">
          <ResearchFeed selectedTiers={selectedTiers} />
        </section>
      </div>
    </div>
  );
}
