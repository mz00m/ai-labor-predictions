import { describe, expect, it } from "vitest";
import { adoption, adoptionPresets } from "./adoption";
import { capabilities, capabilityPresets } from "./capability";

const baseline = capabilities(capabilityPresets.central);
const run = adoption(baseline, adoptionPresets.central);

describe("firm adoption and deployment", () => {
  it("starts every scenario at the same Census anchors, separate from estimated employment exposure", () => {
    expect(run[0].digitalFirms).toBe(0.246);
    expect(run[0].physicalFirms).toBe(0.013);
    expect(run[0].physicalReach).toBeCloseTo(0.116307, 6);
    expect(run[0].digitalReach).toBeCloseTo(0.41155, 4);
    expect(run[0].digitalUse).toBeCloseTo(run[0].digitalReach * 0.2);
    expect(run[0].physicalUse).toBeCloseTo(run[0].physicalReach * 0.08);
    for (const input of Object.values(adoptionPresets)) {
      expect(adoption(baseline, input)[0]).toEqual(run[0]);
    }
    // A one-year continuation of the observed odds slope at the 95% ceiling.
    expect(run[1].digitalFirms).toBeCloseTo(0.3365, 4);
  });

  it("deploys newly feasible work over time, with firm decisions lagging capability", () => {
    const old = baseline[0];
    const step = [{ ...old }, { ...old, year: 2027, digital: 1 }, { ...old, year: 2028, digital: 1 }];
    const stable = step.map(p => ({ ...p, digital: old.digital }));
    const spike = adoption(step, adoptionPresets.central);
    const flat = adoption(stable, adoptionPresets.central);
    expect(spike[1].digitalFirms).toBe(flat[1].digitalFirms);
    expect(spike[2].digitalFirms).toBeGreaterThan(flat[2].digitalFirms);
    // The technically feasible basket expanded, but didn't all ship at once.
    expect(spike[1].digitalUse).toBeLessThan(flat[1].digitalUse);
    expect(spike[1].digitalUse).toBeGreaterThan(flat[1].digitalUse * old.digital);
    const initial = old.digital * spike[0].digitalUse;
    const target = spike[1].digitalReach * (1 - 0.8 * 0.65);
    expect(spike[1].digitalUse).toBeCloseTo(initial + (target - initial) * (1 - Math.exp(-1/3)));
  });

  it("keeps cost changes channel-specific, and reacts separately to longer implementation", () => {
    const cheaper = adoption(baseline, { ...adoptionPresets.central, robotCostDecline: 25 });
    const delayed = adoption(baseline, { ...adoptionPresets.central, rolloutYears: 6 });
    expect(cheaper[5].robotCost).toBeCloseTo(100 * 0.75 ** 5);
    expect(cheaper[5].physicalFirms).toBeGreaterThan(run[5].physicalFirms);
    expect(cheaper[5].physicalUse).toBeGreaterThan(run[5].physicalUse);
    expect(cheaper[5].digitalFirms).toBe(run[5].digitalFirms);
    expect(cheaper[5].digitalUse).toBe(run[5].digitalUse);
    expect(delayed[5].physicalUse).toBeLessThan(run[5].physicalUse);
    expect(delayed[5].digitalUse).toBeLessThan(run[5].digitalUse);
  });

  it("preserves physical and digital bounds under all nine independent paths", () => {
    for (const c of Object.values(capabilityPresets)) for (const d of Object.values(adoptionPresets)) {
      const path = capabilities(c);
      const projection = adoption(path,d);
      expect(projection).toHaveLength(21);
      projection.forEach((p,i) => {
        expect(p.year).toBe(2026 + i);
        expect(p.digitalFirms).toBeLessThanOrEqual(0.95);
        expect(p.physicalFirms).toBeLessThanOrEqual(0.50);
        for (const key of ["digital", "physical"] as const) {
          const deployed = p[`${key}Use`] * path[i][key];
          const reached = p[`${key}Reach`] * path[i][key];
          expect(deployed).toBeGreaterThanOrEqual(0);
          expect(deployed).toBeLessThanOrEqual(reached + 1e-12);
          expect(reached).toBeLessThanOrEqual(path[i][key]);
          if (i) expect(deployed).toBeGreaterThanOrEqual(projection[i-1][`${key}Use`] * path[i-1][key] - 1e-12);
        }
      });
    }
  });

  it("never delegates technically infeasible hours and rejects invalid inputs", () => {
    const noRobots = adoption(baseline.map(p => ({ ...p, physical: 0 })),adoptionPresets.central);
    expect(noRobots.every(p => p.physicalUse === 0)).toBe(true);
    expect(() => adoption(baseline.slice(1), adoptionPresets.central)).toThrow(RangeError);
    expect(() => adoption(baseline, { ...adoptionPresets.central, rolloutYears: 0 })).toThrow(RangeError);
    expect(() => adoption(baseline, { ...adoptionPresets.central, softwareCostDecline: -1 })).toThrow(RangeError);
  });
});
