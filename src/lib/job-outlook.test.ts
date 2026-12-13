import { describe, expect, it } from "vitest";
import { jobs, project, roles, years } from "@/app/work-in-2046/model";
import { presetRuns, scenarioNames } from "@/app/work-in-2046/scenario";
import { profiles } from "./occupation-profile-data";
import { jobOutlook } from "./job-outlook";

const forJob = (slug: string) => jobOutlook(profiles.get(slug)!.occupation);

describe("job outlooks", () => {
  it("uses the Work in 2046 time estimates for each detailed role and scenario", () => {
    for (const role of roles) {
      const { week, scenarios } = forJob(jobs[role].slug);
      expect(week.role).toBe(role);
      for (const { name, points } of scenarios) {
        for (const p of points) {
          const national = project(role, p.year, 0, presetRuns[name]);
          expect(week.digital * p.digital).toBeCloseTo(national.digitalSaved * .4, 10);
          expect(week.physical * p.physical).toBeCloseTo(national.physicalSaved * .4, 10);
        }
      }
    }
  });

  it("keeps role examples, broad group assumptions, and hypothetical weeks distinct", () => {
    const designer = forJob("graphic-designers");
    expect(designer.week).toMatchObject({ title: "Graphic Designer", basis: "task", physical: 0 });
    expect(designer.example.stages[2046]).toContain("brand");
    expect(forJob("hand-laborers-and-material-movers").week.title).toBe("Stockers and order fillers");
    expect(forJob("gaming-services-occupations").week.basis).toBe("sample");
    expect(forJob("pest-control-workers").week.basis).toBe("field");
  });

  it("models new savings after adoption, with an example for every year and occupation", () => {
    for (const { occupation } of profiles.values()) {
      const { week, scenarios, example } = jobOutlook(occupation);
      expect(week.digital + week.physical).toBeLessThanOrEqual(40);
      expect(scenarios.map(s => s.name)).toEqual(scenarioNames);
      expect(scenarios.every(s => s.points.every(p =>
        p.digital >= 0 && p.physical >= 0 && Math.max(p.digital, p.physical) <= 1 - s.checks / 100
      ))).toBe(true);
      expect(years.every(y => !!example.stages[y])).toBe(true);
      expect(example.practice).toBeTruthy();
    }
  });
});
