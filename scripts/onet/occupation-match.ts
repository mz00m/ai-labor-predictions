import { computeTaskComposition, WORK_ACTIVITY_TO_CATEGORY } from "./work-activity-mapping";

export interface MatrixLine {
  code: string;
  jobs: number;
  exposure: string;
}

interface Rating {
  name: string;
  importance: number;
}

export interface OnetOccupation {
  title: string;
  tasks: string[];
  ratings: Map<string, Rating>;
}

/** Require at least half of linked national employment before using a group's ratings. */
export const MIN_ACTIVITY_COVERAGE = 0.5;

export function matchActivities(lines: MatrixLine[], byCode: Map<string, OnetOccupation>) {
  const codes = new Set<string>();
  let linkedJobs = 0;
  let ratedJobs = 0;
  const rated: Array<{ code: string; jobs: number; record: OnetOccupation }> = [];
  for (const line of lines) {
    if (!/^\d{2}-\d{4}$/.test(line.code) || codes.has(line.code) ||
        !Number.isSafeInteger(line.jobs) || line.jobs <= 0) {
      throw new Error(`Invalid or repeated BLS line ${line.code}`);
    }
    codes.add(line.code);
    linkedJobs += line.jobs;
    // Combined BLS lines and O*NET specializations have no component weights.
    // Never substitute a similar title, a sub-specialty, or an equal split.
    const code = line.code + ".00";
    const record = byCode.get(code);
    if (record?.ratings.size) {
      ratedJobs += line.jobs;
      rated.push({ code, jobs: line.jobs, record });
    }
  }
  const onetCoverage = linkedJobs > 0 ? ratedJobs / linkedJobs : 0;
  const usable = onetCoverage >= MIN_ACTIVITY_COVERAGE ? rated : [];
  const single = usable.length === 1 ? usable[0] : undefined;
  const workActivities = [];
  if (usable.length) {
    // Use the same employment denominator for every activity. A rating that
    // O*NET recommends suppressing is omitted from the entire blend.
    for (const [elementId, { name }] of usable[0].record.ratings) {
      if (!usable.every(({ record }) => record.ratings.has(elementId))) continue;
      let weighted = 0;
      for (const { jobs, record } of usable) {
        const activity = record.ratings.get(elementId)!;
        if (activity.name !== name) throw new Error(`Conflicting activity names for ${elementId}`);
        weighted += jobs * activity.importance;
      }
      workActivities.push({
        elementId, name,
        importance: Math.round(weighted / ratedJobs * 10000) / 10000,
        category: WORK_ACTIVITY_TO_CATEGORY[elementId],
      });
    }
    if (!workActivities.length) throw new Error("No common O*NET activities");
    workActivities.sort((a, b) => b.importance - a.importance);
  }
  const levels = new Set(lines.map(line => line.exposure));
  return {
    onetCode: single?.code ?? "",
    onetTitle: single?.record.title ?? "",
    blsCodes: [...codes],
    onetCodes: usable.map(row => row.code),
    onetCoverage,
    taskComposition: computeTaskComposition(workActivities),
    tasks: workActivities.slice(0, 15).map(({ name, category, importance }) => ({
      name, category, importance,
    })),
    // Raw occupation-specific statements do not describe a blended title.
    onetTasks: single?.record.tasks ?? [],
    workActivities,
    ...(levels.size === 1 ? {
      blsAiExposure: lines[0].exposure,
      blsAiExposureSource: "bls-ai-exposure-categories-2026",
    } : {}),
  };
}
