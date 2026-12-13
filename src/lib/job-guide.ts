import { examples } from "@/data/job-examples";
import { JOB_PROFILES } from "@/data/job-tasks";
import { TASK_VIS_TO_ENRICHED } from "@/data/task-vis-to-enriched";
import { factors, dimensions, type Factor, type ProfileScores } from "./occupation-profile";
import type { JobProfile } from "./occupation-profile-data";
import { WEIGHTS } from "./scoring-shared";

const reasons: Record<Factor, [string, string]> = {
  technicalExposure: ["AI can help with relatively few tasks in this job.", "AI can already help with many of the tasks."],
  adoptionSpeed: ["Employers may need more time to put AI to work here.", "Employers could put AI to work quickly in this field."],
  complementarity: ["Many tasks still need a person to make the final call.", "The model sees fewer tasks where AI would need a person’s help."],
  adaptability: ["Pay and training suggest workers may have more options for switching jobs.", "Pay and training suggest workers may have fewer options for switching jobs."],
  demandElasticity: ["Lower prices could bring in enough new customers to keep people busy.", "Lower prices may bring in little extra work."],
};

// Relative to setting every input to its midpoint. The signed contributions
// sum to the unrounded netRisk100 less 50. Use published scores for display.
export function drivers(scores: ProfileScores) {
  return factors.map(key=>{
    const points = (scores[key]-5) * WEIGHTS[key] * 10 * (dimensions[key].isPressure ? 1 : -1);
    return { key, points, label: dimensions[key].label, reason: reasons[key][points > 0 ? 1 : 0] };
  }).sort((a,b)=>Math.abs(b.points)-Math.abs(a.points));
}

export function workExamples({ occupation }: JobProfile) {
  const [assisted, judgment] = examples[occupation.slug];
  const links = JOB_PROFILES.filter(j => TASK_VIS_TO_ENRICHED[j.id] === occupation.slug)
    .map(({ id, title }) => ({ id, title }));
  return { assisted, judgment, links };
}
