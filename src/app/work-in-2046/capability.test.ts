import { describe, expect, it } from "vitest";
import { capabilities, capabilityPresets, difficultyBands, horizonCeiling } from "./capability";

const { slow, central, fast } = capabilityPresets;

describe("Capability before firm adoption", () => {
  it("keeps the METR 80% horizon and the human-workplace robot reference common to all paths", () => {
    const [base] = capabilities(central);
    expect(base.digitalHours * 60).toBeCloseTo(185.911829, 6);
    expect(base.physical).toBeCloseTo(0.24);
    expect(base.physicalIndex).toBe(1);
    expect(difficultyBands.reduce((sum, b)=>sum + b.weight, 0)).toBeCloseTo(1);
    expect(base.digital).toBeCloseTo(0.308, 3);
    expect(capabilities(slow)[0]).toEqual(base);
    expect(capabilities(fast)[0]).toEqual(base);
  });

  it("compounds early and halves the number of doublings per time interval after each slowdown period", () => {
    const p = capabilities(central);
    const first = Math.log2(p[8].physicalIndex / p[0].physicalIndex);
    const second = Math.log2(p[16].physicalIndex / p[8].physicalIndex);
    expect(second).toBeCloseTo(first / 2, 10);
    expect(p[1].digitalHours).toBeGreaterThan(2 * p[0].digitalHours);
    expect(p[5].digitalHours).toBe(horizonCeiling);
    expect(p[5].physical).toBeCloseTo(0.521, 3);
    expect(p[20].physical).toBeCloseTo(0.725, 3);
  });

  it("changes each domain independently and speeds both up when rapid progress lasts longer", () => {
    const p = capabilities(central);
    const fasterHands = capabilities({ ...central, physicalMonths: fast.physicalMonths });
    const fasterSoftware = capabilities({ ...central, digitalMonths: fast.digitalMonths });
    const longer = capabilities({ ...central, slowdownYears: fast.slowdownYears });
    expect(fasterHands[2].physical).toBeGreaterThan(p[2].physical);
    expect(fasterSoftware[2].digital).toBeGreaterThan(p[2].digital);
    expect(fasterHands.map(a=>a.digital)).toEqual(p.map(a=>a.digital));
    expect(fasterSoftware.map(a=>a.physical)).toEqual(p.map(a=>a.physical));
    expect(longer[2].digital).toBeGreaterThan(p[2].digital);
    expect(longer[2].physical).toBeGreaterThan(p[2].physical);
  });

  it("stays bounded through 2046 at both ends of each control", () => {
    for (const digitalMonths of [3, 36]) for (const physicalMonths of [6, 240]) for (const slowdownYears of [1, 30]) {
      const p = capabilities({ digitalMonths, physicalMonths, slowdownYears });
      expect(p).toHaveLength(21);
      p.forEach((a, i) => {
        expect(a.year).toBe(2026 + i);
        expect(a.digitalHours).toBeLessThanOrEqual(horizonCeiling);
        expect(Number.isFinite(a.physicalIndex)).toBe(true);
        for (const key of ["digital","physical"] as const) {
          expect(a[key]).toBeGreaterThanOrEqual(i === 0 ? 0 : p[i - 1][key]);
          expect(a[key]).toBeLessThanOrEqual(1);
        }
      });
    }
  });

  it("rejects impossible progress periods", () => {
    for (const n of [0, -3, Infinity, NaN]) {
      expect(() => capabilities({ ...central, physicalMonths: n })).toThrow(RangeError);
    }
  });
});
