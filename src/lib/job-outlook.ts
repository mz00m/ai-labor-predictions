import { jobs, labor, roles, years } from "@/app/work-in-2046/model";
import { presetRuns, scenarioNames } from "@/app/work-in-2046/scenario";
import { JOB_PROFILES, type JobProfile } from "@/data/job-tasks";
import { TASK_VIS_TO_ENRICHED } from "@/data/task-vis-to-enriched";
import { exampleFor } from "./job-outlook-examples";

// The national forecast screens potential work first. Apply the same weights
// to the task explorer's illustrative time estimates, never to O*NET importance.
const eligible: Record<JobProfile["tasks"][number]["category"], number> = {
  "information-processing": 1,
  communication: .75,
  "analysis-decision": .5,
  "creative-generative": .5,
  "coordination-management": .25,
  "technical-specialized": .25,
  "physical-manual": .75,
  interpersonal: 0,
};

type Occupation = { slug: string; category: string; blsCodes: string[] };

function weekFor({ slug, blsCodes }: Occupation) {
  const role = roles.find(key => jobs[key].slug === slug);
  if (role) {
    const { digital, physical, role: title } = jobs[role];
    return { digital, physical, title, role, basis: "story" as const };
  }
  const matches = JOB_PROFILES.filter(job => TASK_VIS_TO_ENRICHED[job.id] === slug);
  if (matches.length === 1) {
    const { title, tasks } = matches[0];
    const total = tasks.reduce((sum, task) => sum + task.timeShare, 0);
    let digital = 0, physical = 0;
    for (const task of tasks) {
      const share = 100 * task.timeShare * eligible[task.category] / total;
      if (task.category === "physical-manual") physical += share;
      else digital += share;
    }
    return { digital, physical, title, role, basis: "task" as const };
  }
  // Use the national group directly when only broad data are available.
  // Do not silently choose one SOC when the title spans unrelated groups.
  const prefixes = new Set(blsCodes.map(code => code.slice(0, 2)));
  const group = presetRuns.central.totals[0].groups.find(g =>
    prefixes.size === 1 && prefixes.has(g.socCode.slice(0, 2)));
  if (group) {
    return { digital: group.digital, physical: group.physical, title: group.shortTitle, role, basis: "field" as const };
  }
  // No mapped group. Explore an explicitly hypothetical task, with no job-wide estimate.
  return { digital: 10, physical: 0, title: "4 hours of paperwork", role, basis: "sample" as const };
}

// At a fixed volume of work, savings scale linearly with hours selected.
// Each factor includes the 2026 baseline, rollout, and time spent on checks.
// Send only those factors, never the national simulation or occupation catalog.
const factors = scenarioNames.map(name => {
  const run = presetRuns[name];
  return {
    name,
    checks: run.input.rework,
    points: years.map(year => ({
      year,
      digital: labor({ digital: 1, physical: 0 }, year, run).saved,
      physical: labor({ digital: 0, physical: 1 }, year, run).saved,
    })),
  };
});

export function jobOutlook(job: Occupation) {
  const week = weekFor(job);
  return {
    week: { ...week, digital: Math.round(week.digital * 4) / 10, physical: Math.round(week.physical * 4) / 10 },
    example: exampleFor(job.slug, job.category),
    scenarios: factors,
  };
}

export type JobOutlook = ReturnType<typeof jobOutlook>;
