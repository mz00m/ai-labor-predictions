import type { Metadata } from "next";
import enrichedData from "@/data/enriched-occupations.json";
import { scoreKarpathyOccupations } from "@/lib/karpathy-scoring";
import { TASK_VIS_TO_ENRICHED } from "@/data/task-vis-to-enriched";
import JobTaskVisualizerWrapper from "@/components/task-visualizer/JobTaskVisualizerWrapper";

export const metadata: Metadata = {
  title: "Where could AI change your work?",
  description:
    "Explore how different assumptions about task mix and AI costs could change a typical job.",
};

// Pre-compute 5D scores for occupations that map from task-vis profiles
const rawForScoring = enrichedData.occupations.map((o) => ({
  title: o.title,
  slug: o.slug,
  category: o.category,
  pay: o.pay,
  jobs: o.jobs,
  outlook: null,
  outlook_desc: "",
  education: o.education,
  exposure: o.exposure,
  exposure_rationale: o.exposure_rationale,
  url: o.blsUrl,
}));

const allScored = scoreKarpathyOccupations(rawForScoring);
const scoredBySlug = new Map(allScored.map((s) => [s.raw.slug, s]));

// Build a map from task-vis job ID → dimension scores
const dimensionScores: Record<
  string,
  {
    scores: Record<string, number>;
    dimensionality: {
      effectiveDimensions: number;
      complementarityBase: number;
      dimensionalityAdj: number;
      source: "cfo" | "heuristic";
    };
  }
> = {};

for (const [jobId, enrichedSlug] of Object.entries(TASK_VIS_TO_ENRICHED)) {
  const scored = scoredBySlug.get(enrichedSlug);
  if (scored) {
    dimensionScores[jobId] = {
      scores: scored.scores,
      dimensionality: scored.dimensionality,
    };
  }
}

export default function TaskVisualizerPage() {
  return (
    <div>
      <header className="mb-8">
        <h1 className="publication-title">
          Where could AI change your work?
        </h1>
        <p className="text-md text-[var(--muted)] mt-2 max-w-2xl leading-relaxed">
          Pick a job, adjust how you spend your time, and see which tasks might face cost pressure first. This is a scenario, not a forecast of what happens to your job.
        </p>
      </header>

      <JobTaskVisualizerWrapper dimensionScores={dimensionScores} />
    </div>
  );
}
