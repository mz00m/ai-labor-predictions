import { describe, expect, it } from "vitest";
import { entryByOccupation, hiringByFunction, entryGap } from "./career-ladder";

describe("UK career ladder", () => {
  it("compares only the four seniority pairs in figure 3, in percentage points", () => {
    const gaps = hiringByFunction.map(({ name, entry, senior }) => [name, entryGap(entry, senior).points]);
    expect(gaps).toEqual([["Engineering", -9], ["Finance", -2], ["Legal", 8], ["Sales", 9]]);
  });

  it("keeps the occupations shown in figure 2 separate from the paired rates", () => {
    expect(entryByOccupation).toHaveLength(18);
    expect(entryByOccupation.filter(([, rate]) => rate > 0)).toHaveLength(8);
    expect(entryByOccupation[0]).toEqual(["Accountant", -29.4]);
    expect(entryByOccupation[17]).toEqual(["Retail assistant", 24.7]);
  });

  it("draws equal gaps on opposite sides of zero with a common scale", () => {
    expect(entryGap(-19, -10)).toEqual({ points: -9, left: "5%", width: "45%" });
    expect(entryGap(-6, -15)).toEqual({ points: 9, left: "50%", width: "45%" });
    expect(entryGap(-8, -8)).toEqual({ points: 0, left: "50%", width: "0%" });
  });
});
