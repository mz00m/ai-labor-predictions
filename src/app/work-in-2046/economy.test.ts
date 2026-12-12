import { describe, expect, it } from "vitest";
import { OCCUPATION_GROUPS } from "@/data/economy-occupations";
import { economicDefaults as defaults, economy, impact, type RolloutPoint } from "./economy";

const start: RolloutPoint = {
  year: 2026, digital: 0.4, digitalUse: 0.5, physical: 0.2, physicalUse: 0.5,
};
const later: RolloutPoint = {
  year: 2036, digital: 0.75, digitalUse: 0.8, physical: 0.5, physicalUse: 0.65,
};
const saturated: RolloutPoint = {
  year: 2046, digital: 1, digitalUse: 1, physical: 1, physicalUse: 1,
};
const mix = { digital: 30, physical: 40 };

describe("Paid hours required across the U.S. economy", () => {
  it("anchors each group once to May 2025 OEWS without rounding to thousands", () => {
    const [base] = economy([start], defaults);
    expect(base.groups).toHaveLength(22);
    expect(new Set(base.groups.map(g => g.socCode)).size).toBe(22);
    expect(base.base).toBe(155495730);
    expect(base.required).toBe(base.base);
    expect(base.change).toBe(0);
    for (const g of base.groups) {
      const source = OCCUPATION_GROUPS.find(item => item.socCode === g.socCode)!;
      expect(Math.round(g.base / 1000)).toBe(source.employment);
      expect(Object.values(source.taskComposition).reduce((a,b) => a+b,0)).toBeCloseTo(1, 10);
      expect(Math.min(g.digital, g.physical)).toBeGreaterThanOrEqual(0);
      expect(g.digital + g.physical).toBeLessThanOrEqual(100 - 100 * source.taskComposition.interpersonal + 1e-9);
    }
  });

  it("does not count technology already in use or capability without uptake", () => {
    const noUptake = { ...start, digitalUse: 0, physicalUse: 0 };
    const [,same,more] = economy([noUptake, { ...noUptake, year: 2031 },
      { ...saturated, digitalUse: 0, physicalUse: 0 }], defaults);
    expect(same.released).toBe(0);
    expect(more.gross).toBe(0);
    expect(more.required).toBeCloseTo(more.base * 1.003 ** 20, 4);
    expect(economy([start, { ...start, year: 2046 }], defaults)[1].gross).toBe(0);
    expect(impact(mix, saturated, saturated, defaults).saved).toBe(0);
  });

  it("applies deployment to remaining tasks, allows for checks, then reuses time only once", () => {
    // Digital coverage goes from .20 to .60 (half the remaining work),
    // physical from .10 to .325 (a quarter of the remaining work).
    const r = impact(mix, later, start, defaults, 120);
    expect(r.gross).toBeCloseTo(25);
    expect(r.checks).toBeCloseTo(5);
    expect(r.digitalSaved).toBeCloseTo(12);
    expect(r.physicalSaved).toBeCloseTo(8);
    expect(r.time).toBeCloseTo(80);
    expect(r.reused).toBeCloseTo(10);
    expect(r.index).toBeCloseTo(108); // 120 * (80 + 10) / 100
    expect(r.withoutRobots).toBeCloseTo(112.8); // 120 * (88 + 6) / 100
    expect(impact(mix, later, start, defaults, r.breakEven).index).toBeCloseTo(100);
  });

  it("conserves hours across 22 groups, including no savings and full reuse", () => {
    for (const rework of [0, 20, 100]) for (const rebound of [0, 50, 100]) {
      const input = { annualGrowth: -0.5, rework, rebound };
      for (const t of economy([start, later, saturated], input)) {
        for (const key of ["reference","gross","checks","released","reused","gap","required"] as const) {
          expect(t.groups.reduce((s,g) => s + g[key], 0)).toBeCloseTo(t[key], 4);
        }
        expect(t.released).toBeCloseTo(t.gross - t.checks, 5);
        expect(t.required).toBeCloseTo(t.reference - t.released + t.reused, 5);
        expect(t.saved).toBeCloseTo(100 * t.released / t.reference);
        expect(t.change).toBeCloseTo(100 * (t.required / t.base - 1));
        if (rework === 100 || rebound === 100) {
          expect(t.required).toBe(t.reference);
          expect(t.gap).toBe(0);
        }
        for (const g of t.groups) {
          expect(g.digitalSaved + g.physicalSaved).toBeCloseTo(g.saved);
          expect(g.required).toBeGreaterThanOrEqual(0);
          expect(g.required).toBeCloseTo(g.reference + g.gap, 5);
        }
      }
    }
  });
});
