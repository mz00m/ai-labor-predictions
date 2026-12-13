import type { Metadata } from "next";
import { profiles } from "@/lib/occupation-profile-data";
import type { DimensionScoresMap } from "@/components/task-visualizer/JobTaskVisualizer";
import { TASK_VIS_TO_ENRICHED } from "@/data/task-vis-to-enriched";
import JobTaskVisualizerWrapper from "@/components/task-visualizer/JobTaskVisualizerWrapper";

export const metadata: Metadata = {
  alternates: { canonical: "/task-visualizer" },
  title: "Which of your tasks could AI do?",
  description:
    "Choose a job to compare the cost of AI with an hourly wage.",
};

// Keep the national comparison separate from the interactive task scenario.
const dimensionScores: DimensionScoresMap = {};
const handbook: Record<string, { title: string; url: string }> = {};
for (const [jobId, slug] of Object.entries(TASK_VIS_TO_ENRICHED)) {
  const profile = profiles.get(slug);
  if (!profile) continue;
  handbook[jobId] = { title: profile.occupation.title, url: profile.occupation.blsUrl };
  if (!profile.rating) continue;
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
          Which of your tasks could AI do?
        </h1>
        <p className="text-md text-[var(--muted)] mt-2 max-w-2xl leading-relaxed">
          Adjust the time you spend on each task. See when AI could cost less than the assumed wage, including setup and review.
        </p>
      </header>

      <JobTaskVisualizerWrapper dimensionScores={dimensionScores} handbook={handbook} />
    </div>
  );
}
