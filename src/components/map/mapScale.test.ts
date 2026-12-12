import { describe, expect, it } from "vitest";
import { createMapScale, MISSING_COLOR } from "./mapScale";

describe("regional map color scale", () => {
  it("keeps the 39 tied state scores together without empty quintiles", () => {
    const scale = createMapScale([51, ...Array(39).fill(52), ...Array(10).fill(53), 54], "quantile");
    expect(scale.tied).toBe(true);
    expect(scale.bins.map(b => [b.min, b.max, b.count])).toEqual([
      [51, 51, 1], [52, 52, 39], [53, 53, 10], [54, 54, 1],
    ]);
    expect(scale.color(52)).toBe(scale.bins[1].color);
  });

  it("preserves quintile cutoffs for a distribution with five groups", () => {
    const scale = createMapScale([9, 1, 5, 2, 7, 0, 4, 8, 6, 3], "quantile");
    expect(scale.tied).toBe(false);
    expect(scale.bins.map(b => [b.min, b.max])).toEqual([[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]]);
  });

  it("uses equal-width bands if repeated thresholds mask many distinct values", () => {
    const scale = createMapScale([...Array(20).fill(0), 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "quantile");
    expect(scale.tied).toBe(true);
    expect(scale.bins.map(b => b.count)).toEqual([21, 2, 2, 2, 3]);
  });

  it("keeps absolute cutoffs fixed even when the observed range is narrow", () => {
    const scale = createMapScale([51, 52, 53, 54], "absolute");
    expect(scale.bins.map(b => b.count)).toEqual([0, 0, 4, 0]);
    expect([0, 35, 50, 65].map(scale.color)).toEqual(scale.bins.map(b => b.color));
    expect(scale.color(100)).toBe(scale.bins[3].color);
  });

  it("stretches the same cutoffs over the observed extent", () => {
    const scale = createMapScale([40, 47, 50, 53, 60], "stretched");
    expect(scale.bins.map(b => b.count)).toEqual([1, 1, 1, 2]);
    expect(scale.color(53)).toEqual(scale.color(60));
  });

  for (const mode of ["quantile", "absolute", "stretched"] as const) {
    it(`keeps missing values out of the ${mode} distribution`, () => {
      const values = [null, NaN, Infinity, -Infinity, 0, 50, 50, 100];
      const scale = createMapScale(values, mode);
      expect([scale.missing, scale.count]).toEqual([4, 4]);
      for (const v of values.slice(0, 4)) expect(scale.color(v)).toBe(MISSING_COLOR);
      for (const bin of scale.bins) {
        expect(bin.count).toBe(values.filter(v => scale.color(v) === bin.color).length);
        expect(bin.color).not.toBe(MISSING_COLOR);
      }
      const empty = createMapScale([null, NaN], mode);
      expect(empty).toMatchObject({ count: 0, min: null, max: null, missing: 2, bins: [] });
    });
    it(`does not invent differences for constant ${mode} data`, () => {
      const scale = createMapScale([50, 50, 50], mode);
      expect(scale.bins.filter(b => b.count > 0)).toEqual([
        expect.objectContaining({ count: 3, color: scale.color(50) }),
      ]);
    });
  }
});
