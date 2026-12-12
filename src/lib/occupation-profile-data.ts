// The JSON files stay on the server. Only the fields a view needs go to a client.
import enriched from "@/data/enriched-occupations.json";
import risk from "@/data/risk/occupation-risk.json";
import { hasActivityData, occupationOutcomes } from "./occupation-activity";
import { estimateComplementarityFromTasks } from "./scoring-shared";
import { factors, type ChartOccupation, type ProfileScores } from "./occupation-profile";

const bySlug = new Map(risk.occupations.map(occ => [occ.slug, occ]));

function profileFor(occupation: typeof enriched.occupations[number]) {
  const row = bySlug.get(occupation.slug);
  // Only show an assessment if both the activity records and the model
  // output cover this occupation. Keep unscored titles available by URL.
  if (!row || !row.jobs || occupation.taskComposition.communication === undefined
    || !hasActivityData(occupation) || !hasActivityData(row)
    || !(row.archetype in occupationOutcomes)
    || !Number.isInteger(row.netRisk100) || row.netRisk100 < 0 || row.netRisk100 > 100
    || factors.some(key => !(row[key] >= 0 && row[key] <= 10))) {
    return { occupation, rating: null };
  }
  const { technicalExposure, adoptionSpeed, adaptability, demandElasticity, complementarity, netRisk100 } = row;
  const scores: ProfileScores = { technicalExposure, adoptionSpeed, adaptability, demandElasticity, complementarity, netRisk100 };
  return {
    occupation,
    rating: {
      scores,
      archetype: row.archetype,
      coverage: occupation.onetCoverage,
      complementarityBase: estimateComplementarityFromTasks(occupation.taskComposition),
      effectiveDimensions: row.effectiveDimensions,
    },
  };
}

export const profiles = new Map(enriched.occupations.map(occ => [occ.slug, profileFor(occ)]));
export const onetVersion = enriched.onetVersion;
export type JobProfile = ReturnType<typeof profileFor>;

export function chartOccupations(rawData: ChartOccupation["raw"][]): ChartOccupation[] {
  return rawData.flatMap(raw => {
    const rating = profiles.get(raw.slug)?.rating;
    if (!rating) return [];
    return [{ raw, ...rating }];
  });
}
