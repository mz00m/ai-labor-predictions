import type { Metadata } from "next";
import { Suspense } from "react";
import EconomyVisualizerClient from "./EconomyVisualizerClient";

export const metadata: Metadata = {
  alternates: { canonical: "/task-visualizer/economy" },
  title: "AI and U.S. jobs by occupation and pay",
  description:
    "Compare U.S. jobs and pay. See how falling AI prices could affect different occupations.",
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
          AI and U.S. jobs
        </h1>
        <p className="publication-deck">
          Compare 22 job groups by pay, gender and the cost of using AI.
        </p>
      </header>

      <Suspense fallback={<div className="py-20 text-center text-[var(--muted)]">Loading...</div>}>
        <EconomyVisualizerClient />
      </Suspense>
    </div>
  );
}
