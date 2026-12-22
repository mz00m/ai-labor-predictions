import { describe, expect, it } from "vitest";
import { copilotQuarterlyHires, percentLabel } from "./copilot-hiring";
import { getPredictionBySlug } from "@/lib/data-loader";
import { detailEvidence } from "./detail-evidence";

describe("technology hiring evidence", () => {
  it("shows the four estimates from Table A.9 as percent changes with their own intervals", () => {
    expect(copilotQuarterlyHires.map(row => percentLabel(row.estimate))).toEqual(["−31%", "−37%", "−32%", "−29%"]);
    expect(copilotQuarterlyHires.every(row => row.low < 0 && row.high > 0)).toBe(true);
    const year = copilotQuarterlyHires[3];
    expect([percentLabel(year.low), percentLabel(year.high)]).toEqual(["−61%", "+9%"]);
  });
  it("keeps only matching forecast points in the forecast panel, and honors source filters", () => {
    const p = getPredictionBySlug("tech-sector-displacement")!;
    const all = detailEvidence(p, [1, 2, 3, 4]);
    expect(all.panels.flatMap(x => x.points.map(y => y.value))).toEqual([15.1, 6.9, 9]);
    expect(detailEvidence(p, [1]).visible).toHaveLength(0);
    expect(all.sources.some(s => s.id === "raymond-dillon-ai-assisted-programming-2026")).toBe(true);
  });
});
