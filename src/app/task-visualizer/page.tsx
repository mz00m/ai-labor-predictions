import { pageMetadata } from "@/lib/share-pages";
import { profiles } from "@/lib/occupation-profile-data";
import type { DimensionScoresMap } from "@/components/task-visualizer/JobTaskVisualizer";
import { TASK_VIS_TO_ENRICHED } from "@/data/task-vis-to-enriched";
import JobTaskVisualizerWrapper from "@/components/task-visualizer/JobTaskVisualizerWrapper";

export const metadata = pageMetadata("/task-visualizer");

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
      <p className="mt-6 max-w-2xl text-sm text-[var(--muted)] leading-relaxed"><a className="text-[var(--accent-text)] underline underline-offset-4" href="https://www.onetcenter.org/dl_files/SkillsTaskSummary.pdf">O*NET’s new Skills-Task Library</a> identifies 26,072 links between skills and tasks. The links cover about 56% of task statements; missing links do not imply a task needs no skill. The library is not yet used in the model above.</p>
      <p className="mt-6 max-w-2xl text-sm text-[var(--muted)] leading-relaxed">For comparison, <a className="text-[var(--accent-text)] underline underline-offset-4" href="https://blog.ai.gov.sg/from-job-postings-to-measurable-tasks/">Singapore’s task framework</a> estimates that AI could aid about 24% of 37,000 task statements. That is a share of task descriptions, not jobs, actual savings or displacement.</p>
    </div>
  );
}
