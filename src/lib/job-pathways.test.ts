import { describe, expect, it } from "vitest";
import { jobPathways, pathwayAreas } from "./job-pathways";
import { rankPathways } from "./rank-pathways";
import { profiles } from "./occupation-profile-data";

describe("career alternatives", () => {
  it("uses verified jobs, avoids self-matches and keeps all 329 ratings intact", () => {
    let count = 0;
    for (const [slug, profile] of profiles) {
      const model = jobPathways(slug);
      if (!profile.rating) {
        expect(model).toBeNull();
        continue;
      }
      count++;
      expect(model?.routes.length).toBe(profile.occupation.onetCodes.length);
      for (const route of model!.routes) {
        const matches = rankPathways(model!, route, 0);
        expect(matches.length).toBeGreaterThan(0);
        expect(matches.every(r => r.dest.changePct !== null && r.dest.openings !== null)).toBe(true);
        expect(rankPathways(model!, route, 0, true).map(r => r.to))
          .toEqual(matches.filter(r => r.dest.changePct! > 0).map(r => r.to));
        expect(matches.every(({ dest }) => dest.slug !== slug &&
          dest.score === profiles.get(dest.slug)?.rating?.scores.netRisk100 &&
          dest.wages.length === pathwayAreas.length)).toBe(true);
        expect(matches.every((r,i) => !i || !r.improves || matches[i-1].improves)).toBe(true);
      }
    }
    expect(count).toBe(329);
  });

  it("compares the same state's pay for specific occupations", () => {
    const model = jobPathways("graphic-designers")!;
    const pa = pathwayAreas.findIndex(([abbr]) => abbr === "PA");
    const matches = rankPathways(model,model.routes[0],pa);
    expect(matches.find(r => r.dest.soc === "27-1011")).toMatchObject({
      payDiff: 36720, wage: 97450, scoreDiff: -5, improves: true,
      shared: expect.arrayContaining(["creative thinking"]),
      dest: { experience: "5 years or more", changePct: 4.2, openings: 12200 },
    });
    expect(rankPathways(model,model.routes[0],0)[0].wage).toBe(102030);
    const growth = rankPathways(model,model.routes[0],pa,true);
    expect(growth.find(r => r.dest.soc === "27-1011")?.wage).toBe(97450);
    expect(growth.every(r => r.dest.changePct! > 0)).toBe(true);
  });

  it("never substitutes U.S. pay when a state suppresses either wage", () => {
    const model = jobPathways("graphic-designers")!;
    const route = model.routes[0];
    const start = model.roles[route.soc];
    const dest = model.roles[route.links[0].to];
    start.wages = [...start.wages];
    dest.wages = [...dest.wages];
    start.wages[1] = dest.wages[1] = null;
    const matches = rankPathways(model,route,1);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.every(r => r.payDiff === null && !r.improves && r.dest !== dest)).toBe(true);
  });
});
