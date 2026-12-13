import { describe, expect, it } from "vitest";
import profiles from "@/data/enriched-occupations.json";
import { jobTrend } from "./job-trends";

describe("U.S. occupation charts", () => {
  it("covers each job code once and preserves pay units and withheld estimates", () => {
    const codes = new Set<string>();
    let salaryProfiles = 0;
    for (const p of profiles.occupations) {
      const trend = jobTrend(p.slug);
      if (!p.blsCodes.length) {
        expect(trend).toBeNull();
        continue;
      }
      expect(trend!.roles.map(r => r.code).sort()).toEqual([...p.blsCodes].sort());
      for (const r of trend!.roles) {
        expect(codes.has(r.code)).toBe(false);
        codes.add(r.code);
        expect(r.jobs2025).toBeGreaterThan(0);
        expect(r.openings).toBeGreaterThanOrEqual(0);
        if (!r.hourly && r.wage2025 !== null && trend!.roles.length === 1) {
          expect(trend!.pay2025).toBe(p.pay);
          salaryProfiles++;
        } else {
          expect(trend!.pay2025).toBeNull();
        }
      }
    }
    expect(codes.size).toBe(605);
    expect(salaryProfiles).toBe(240);
    expect(jobTrend("actors")!.roles[0]).toMatchObject({ hourly: true, wage2025: 29.05 });
    expect(jobTrend("dentists")!.roles.find(r => r.code === "29-1024")).toMatchObject({ wage2022: null, employees2022: null });
    expect(jobTrend("unknown")).toBeNull();
  });

  it("keeps payroll jobs and the broader BLS forecast separate", () => {
    const design = jobTrend("graphic-designers")!;
    expect(design.roles[0]).toMatchObject({
      employees2022: 211890, employees2025: 197830,
      wage2022: 57990, wage2025: 62960,
    });
    expect(design).toMatchObject({ jobs2025: 253100, jobs2035: 248800, changePct: -1.7, openings: 16000 });
  });

  it("sums counts across titles without averaging medians or growth rates", () => {
    expect(jobTrend("software-developers")).toMatchObject({
      jobs2025: 1905400, jobs2035: 2090800, changePct: 9.7,
      openings: 106000, pay2025: null,
    });
  });
});
