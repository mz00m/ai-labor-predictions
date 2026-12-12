import { describe, expect, it } from "vitest";
import jobs from "@/data/karpathy-jobs.json";
import source from "@/data/risk/occupation-risk.json";
import { TASK_VIS_TO_ENRICHED } from "@/data/task-vis-to-enriched";
import { hasActivityData, occupationOutcomes } from "./occupation-activity";
import { profiles, chartOccupations } from "./occupation-profile-data";
import { chartScenario, displayRating, factors } from "./occupation-profile";
import { computeNetRisk } from "./scoring-shared";

const standard = chartOccupations(jobs);

describe("one occupation score across the map, chart and profiles", () => {
  it("uses exactly the published scores, outcomes and activity coverage for each rated job", () => {
    const chart = new Map(standard.map(r => [r.raw.slug, r]));
    expect(chart.size).toBe(source.occupations.length);
    expect(chartScenario(standard, true)).toBe(standard);
    for (const expected of source.occupations) {
      const rating = profiles.get(expected.slug)!.rating!;
      const entry = chart.get(expected.slug)!;
      expect(rating.archetype).toBe(expected.archetype);
      expect(occupationOutcomes[rating.archetype]).toBeTruthy();
      expect(rating.scores.netRisk100).toBe(expected.netRisk100);
      expect(rating.coverage).toBe(expected.onetCoverage);
      expect(entry.scores).toBe(rating.scores);
      expect(entry.archetype).toBe(expected.archetype);
      for (const factor of factors) expect(entry.scores[factor]).toBe(expected[factor]);
      expect(displayRating(entry.scores.netRisk100, "netRisk100")).toBe(expected.netRisk100 + "/100");
    }
  });

  it("retains unscored titles and excludes them from the score chart", () => {
    expect(profiles.size).toBe(jobs.length);
    for (const {slug} of source.unrated) {
      expect(profiles.get(slug)?.rating).toBeNull();
      expect(standard.some(row => row.raw.slug === slug)).toBe(false);
    }
    expect(profiles.get("teacher-assistants")?.occupation.blsCodes).toEqual(["25-9045"]);
    expect(profiles.get("teacher-assistants")?.rating).toBeNull();
    expect(profiles.get("architects")?.occupation.onetCodes).toEqual(["17-1011.00"]);
    const blended = profiles.get("kindergarten-and-elementary-school-teachers")!;
    expect(blended.occupation.onetCode).toBe("");
    expect(blended.occupation.onetCodes).toEqual(["25-2012.00", "25-2021.00"]);
    expect(blended.rating?.coverage).toBe(1);
    expect(profiles.get("physicians-and-surgeons")?.rating?.coverage).toBeLessThan(1);
  });

  it("checks all activity codes, minimum coverage and actual importance data", () => {
    const job = { slug: "architects", onetCodes: ["17-1011.00"], tasks: [{ importance: 4 }] };
    expect(hasActivityData({...job, onetCoverage: 0.5})).toBe(true);
    expect(hasActivityData({...job, onetCoverage: 0.499})).toBe(false);
    expect(hasActivityData({...job, tasks: []})).toBe(false);
    expect(hasActivityData({...job, tasks: [{ importance: 0 }]})).toBe(false);
    expect(hasActivityData({...job, onetCodes: ["17-1011.00", "15-1241.00"]})).toBe(false);
    expect(hasActivityData({...job, slug: "gaming-services-occupations", onetCodes: ["39-1013.00"]})).toBe(false);
    expect(profiles.get("gaming-services-occupations")?.rating).toBeTruthy();
  });

  it("keeps experimental settings off the profile and drops missing experimental values", () => {
    const slug = "registered-nurses";
    const original = profiles.get(slug)!.rating!.scores;
    const before = {...original};
    const scenario = chartScenario(standard, false, { [slug]: 9 });
    expect(scenario).toHaveLength(1);
    const [nurse] = scenario;
    expect(nurse.raw.slug).toBe(slug);
    expect(nurse.scores.technicalExposure).toBe(9);
    expect(nurse.scores.complementarity).toBe(nurse.complementarityBase);
    expect(nurse.scores.netRisk100).toBe(Math.round(10 * computeNetRisk(nurse.scores)));
    expect(original).toEqual(before);
    expect(chartScenario(standard, true).find(row => row.raw.slug === slug)?.scores).toEqual(before);
  });

  it("links task scenarios only to appropriate profiles", () => {
    const links = TASK_VIS_TO_ENRICHED;
    for (const slug of Object.values(links)) expect(profiles.has(slug), slug).toBe(true);
    expect(links["registered-nurse"]).toBe("registered-nurses");
    expect(links["ux-designer"]).toBe("web-developers");
    expect(links["stocker-order-filler"]).toBe("hand-laborers-and-material-movers");
    for (const key of ["hotel-housekeeper", "tax-preparer", "retail-supervisor", "product-manager"]) {
      expect(links[key]).toBeUndefined();
    }
  });
});
