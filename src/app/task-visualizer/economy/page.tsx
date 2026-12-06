import type { Metadata } from "next";
import { Suspense } from "react";
import EconomyVisualizerClient from "./EconomyVisualizerClient";

export const metadata: Metadata = {
  title: "AI and the US Economy | Automation impact by occupation and income",
  description:
    "How will AI automation roll through the US economy? Explore 155.5M jobs across 22 occupation groups by income tier, task composition, and projected automation timeline.",
};

export default function EconomyPage() {
  return (
    <div>
      <header className="mt-5 sm:mt-8">
        <p className="text-sm font-medium text-[var(--accent)] mb-2">
          <a href="/task-visualizer" className="hover:underline">Task Visualizer</a>
          {" / "}
          <span className="text-[var(--muted)]">US Economy</span>
        </p>
        <h1 className="publication-title">
          How AI automation rolls through the US economy
        </h1>
        <p className="publication-deck">
          See where people work today and explore how cheaper AI could change the cost of doing their tasks.
        </p>
      </header>

      <Suspense fallback={<div className="py-20 text-center text-[var(--muted)]">Loading...</div>}>
        <EconomyVisualizerClient />
      </Suspense>
    </div>
  );
}
