import { expect, test } from "vitest";
import snapshot from "@/data/worker-flows.json";
import { flowSegments, flowShares } from "./job-finding";

test("shares use all three published outflows and add to 100 before rounding", () => {
  const s = flowShares({ period: "2026-11", employed: 1484, unemployed: 3975, notInLaborForce: 1607 })!;
  expect(s.employed.toFixed(1)).toBe("21.0");
  expect(s.unemployed + s.employed + s.notInLaborForce).toBeCloseTo(100);
  expect(flowShares({ period: "x", employed: 1, unemployed: null, notInLaborForce: 0 })).toBeNull();
  expect(flowShares({ period: "x", employed: 0, unemployed: 0, notInLaborForce: 0 })).toBeNull();
});

test("missing BLS observations create visible breaks, not interpolation or zero", () => {
  const rows = snapshot.observations;
  expect(rows.filter((r) => r.period >= "2025-09" && r.period <= "2025-12" && !flowShares(r)).map(r => r.period))
    .toEqual(["2025-10", "2025-11"]);
  const segments = flowSegments(rows, "employed");
  expect(segments.length).toBeGreaterThan(1);
  expect(segments.every(s => s.every((r, i) => !i || r.index === s[i - 1].index + 1))).toBe(true);
});
