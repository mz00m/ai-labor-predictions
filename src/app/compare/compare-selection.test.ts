import { describe, expect, it } from "vitest";
import { parseCompareSlugs } from "./compare-selection";

describe("shared research chart comparisons", () => {
  const valid = new Set(["jobs", "wages", "adoption", "exposure", "early-career"]);
  it("removes duplicate and retired choices and enforces the same limit as the picker", () => {
    expect(parseCompareSlugs("old,wages,wages,jobs,adoption,exposure,early-career", valid))
      .toEqual(["wages", "jobs", "adoption", "exposure"]);
  });
  it("shows an empty picker for missing or unknown selections", () => {
    expect(parseCompareSlugs(null, valid)).toEqual([]);
    expect(parseCompareSlugs(",retired,", valid)).toEqual([]);
  });
});
