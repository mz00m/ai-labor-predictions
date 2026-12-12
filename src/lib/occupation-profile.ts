import { computeNetRisk, WEIGHTS } from "./scoring-shared";

export type Factor = keyof typeof WEIGHTS;
export type DimensionKey = Factor | "netRisk100";

export const dimensions: Record<DimensionKey, {
  label: string; shortLabel: string; description: string; isPressure: boolean; anchor: string;
}> = {
  netRisk100: {
    label: "Five-factor score", shortLabel: "Score", isPressure: true, anchor: "composite",
    description: "Higher scores mean more pressure to automate under the model’s assumptions.",
  },
  technicalExposure: {
    label: "AI exposure", shortLabel: "Exposure", isPressure: true, anchor: "exposure",
    description: "How much of the work could AI help with or take over? Gemini rated each occupation.",
  },
  adoptionSpeed: {
    label: "Adoption speed", shortLabel: "Speed", isPressure: true, anchor: "adoption",
    description: "How quickly might employers use AI? We assume faster adoption for digital tasks than hands-on work.",
  },
  adaptability: {
    label: "Worker adaptability", shortLabel: "Adaptability", isPressure: false, anchor: "adaptability",
    description: "Could workers move to another role? The model uses typical pay and entry education as rough indicators.",
  },
  demandElasticity: {
    label: "Demand growth", shortLabel: "Demand", isPressure: false, anchor: "elasticity",
    description: "Could lower prices bring in more work? We estimate the response by occupation and job group.",
  },
  complementarity: {
    label: "AI helping people", shortLabel: "AI assistance", isPressure: false, anchor: "complementarity",
    description: "Would people still play a central role? We look at the mix and variety of activities in the job.",
  },
};

export const factors = Object.keys(WEIGHTS) as Factor[];
export type ProfileScores = Record<DimensionKey, number>;
export interface ChartOccupation {
  raw: {
    slug: string; title: string; category: string;
    jobs: number | null; pay: number | null;
    education: string; exposure_rationale: string; url: string;
    outlook: number | null; outlook_desc: string;
  };
  scores: ProfileScores;
  archetype: string;
  coverage: number;
  complementarityBase: number;
  effectiveDimensions: number;
}

export function displayRating(value: number, dimension: DimensionKey) {
  return dimension === "netRisk100" ? value + "/100" : value.toFixed(1) + "/10";
}

// Alternative assumptions are opt-in on the treemap only. Never recompute
// the default score from rounded inputs or replace a missing alternative.
export function chartScenario(
  records: ChartOccupation[],
  adjustForVariety: boolean,
  alternativeExposure?: Record<string, number>,
): ChartOccupation[] {
  if (adjustForVariety && !alternativeExposure) return records;
  return records.flatMap(occ => {
    const technicalExposure = alternativeExposure
      ? alternativeExposure[occ.raw.slug] : occ.scores.technicalExposure;
    if (!(technicalExposure >= 0 && technicalExposure <= 10)) return [];
    const scores = {
      ...occ.scores, technicalExposure,
      complementarity: adjustForVariety ? occ.scores.complementarity : occ.complementarityBase,
    };
    scores.netRisk100 = Math.round(computeNetRisk(scores) * 10);
    return [{ ...occ, scores }];
  });
}
