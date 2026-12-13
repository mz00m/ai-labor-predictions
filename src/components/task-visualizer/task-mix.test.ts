import { describe, expect, it } from "vitest";
import { calculateCrossoverYear, DEPLOYMENT_OVERHEAD, generateCostTrajectory, JOB_PROFILES } from "@/data/job-tasks";
import { rebalanceTaskMix, summarizeTaskMix } from "./task-mix";
import { TASK_VIS_TO_ENRICHED } from "@/data/task-vis-to-enriched";
import { profiles } from "@/lib/occupation-profile-data";

describe("rebalanceTaskMix", () => {
  it("reallocates time when a slider is lowered from 100%", () => {
    expect(rebalanceTaskMix({ one: 1, two: 0, three: 0 }, "one", .5)).toEqual({ one: .5, two: .25, three: .25 });
  });
  it("preserves the proportions, bounds, and total", () => {
    const mixed = rebalanceTaskMix({ one: .4, two: .4, three: .2 }, "one", .7);
    expect(mixed.two / mixed.three).toBeCloseTo(2);
    expect(Object.values(mixed).reduce((a, b) => a + b)).toBeCloseTo(1, 10);
    expect(rebalanceTaskMix(mixed, "one", 2)).toEqual({ one: 1, two: 0, three: 0 });
  });
});

describe("Task scenarios", () => {
  it("uses the same starting cost and crossing year for every chart and keeps the log axis positive", () => {
    for (const job of JOB_PROFILES) {
      expect(job.tasks.reduce((sum, task) => sum + task.timeShare, 0), job.id).toBeCloseTo(1, 10);
      const week = summarizeTaskMix(job.tasks, {});
      const average = job.tasks.reduce((sum, task) => {
        const costs = generateCostTrajectory(task, job.medianWagePerHr, 20);
        expect(costs.every(point => point.computeCost > 0), task.id).toBe(true);
        expect(costs.find(point => point.computeCost <= point.humanCost)?.year ?? null, task.id)
          .toBe(calculateCrossoverYear(task, job.medianWagePerHr));
        return sum + task.timeShare * costs[0].computeCost;
      }, 0);
      expect(week.withOverhead).toBeCloseTo(average, 8);
    }
  });

  it("updates affected task groups and weekly costs after editing the workweek", () => {
    const { tasks } = JOB_PROFILES.find(j => j.id === "accountant")!;
    const shares = Object.fromEntries(tasks.map(task => [task.id, task.timeShare]));
    const changed = summarizeTaskMix(tasks, rebalanceTaskMix(shares, tasks[0].id, 1));
    expect(changed.substantialGroups).toBe(1);
    expect(changed.withOverhead).toBe(tasks[0].currentComputeCostPerHr * DEPLOYMENT_OVERHEAD);
    expect(summarizeTaskMix(tasks, shares).substantialGroups).toBeGreaterThan(1);
  });

  it("counts linked examples separately from distinct Handbook pages", () => {
    const urls = Object.entries(TASK_VIS_TO_ENRICHED).map(([id, slug]) => {
      expect(JOB_PROFILES.some(job => job.id === id)).toBe(true);
      const url = profiles.get(slug)!.occupation.blsUrl;
      expect(url.startsWith("https://www.bls.gov/ooh/")).toBe(true);
      return url;
    });
    expect(urls).toHaveLength(102);
    expect(new Set(urls).size).toBe(94);
  });
});
