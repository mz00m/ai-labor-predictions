import type { Metadata } from "next";
import { profiles } from "@/lib/occupation-profile-data";
import type { DimensionScoresMap } from "@/components/task-visualizer/JobTaskVisualizer";
import { TASK_VIS_TO_ENRICHED } from "@/data/task-vis-to-enriched";
import JobTaskVisualizerWrapper from "@/components/task-visualizer/JobTaskVisualizerWrapper";

export const metadata: Metadata = {
  title: "Where could AI change your work?",
  description:
    "Explore how different assumptions about task mix and AI costs could change a typical job.",
};

// Keep the national comparison separate from the interactive task scenario.
const dimensionScores: DimensionScoresMap = {};
for (const [jobId, slug] of Object.entries(TASK_VIS_TO_ENRICHED)) {
  const profile = profiles.get(slug);
  if (!profile?.rating) continue;
  dimensionScores[jobId] = {
    title: profile.occupation.title,
    slug,
    scores: profile.rating.scores,
    coverage: profile.rating.coverage,
  };
}

export default function TaskVisualizerPage() {
  return (
    <div>
      <header className="mb-8">
        <h1 className="publication-title">
          Where could AI change your work?
        </h1>
        <p className="text-md text-[var(--muted)] mt-2 max-w-2xl leading-relaxed">
          Pick a job, adjust how you spend your time, and see which tasks might face cost pressure first. This scenario can’t forecast what happens to your job.
        </p>
      </header>

      <JobTaskVisualizerWrapper dimensionScores={dimensionScores} />
    </div>
  );
}
