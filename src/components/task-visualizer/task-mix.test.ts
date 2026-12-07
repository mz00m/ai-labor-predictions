import { describe, expect, it } from "vitest";
import { rebalanceTaskMix } from "./task-mix";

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
