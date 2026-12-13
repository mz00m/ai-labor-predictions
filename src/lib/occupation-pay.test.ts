import { describe, expect, it } from "vitest";
import { compareHandbookPay, handbookPay } from "./occupation-pay";
import { profiles } from "./occupation-profile-data";
import { inMay2025Dollars } from "./job-prices";
import { jobTrend } from "./job-trends";

describe("Pay units and published medians", () => {
  it("keeps all four hourly Handbook profiles out of salary comparisons", () => {
    const hourly = [];
    for (const { occupation } of profiles.values()) {
      const pay = handbookPay(occupation);
      if (!pay?.hourly) continue;
      expect(pay.value * 2080, occupation.slug).toBeCloseTo(occupation.pay!, 2);
      hourly.push([occupation.slug, pay.display]);
    }
    expect(hourly).toEqual([
      ["actors", "$29.05/hr"],
      ["announcers", "$22.50/hr"],
      ["dancers-and-choreographers", "$25.40/hr"],
      ["musicians-and-singers", "$47.80/hr"],
    ]);
    expect(handbookPay(profiles.get("graphic-designers")!.occupation)?.display).toBe("$62,960/yr");
    expect(handbookPay(profiles.get("fishers-and-related-fishing-workers")!.occupation)).toBeNull();
  });

  it("sorts hourly rates within units, keeping missing pay last in both directions", () => {
    const input = ["actors", "fishers-and-related-fishing-workers", "musicians-and-singers", "graphic-designers"]
      .map(slug => profiles.get(slug)!.occupation);
    for (const direction of [1, -1] as const) {
      const sorted = input.slice().sort((a, b) => compareHandbookPay(a, b, direction));
      expect(sorted.map(r => r.slug)).toEqual(["graphic-designers",
        ...(direction === 1 ? ["actors", "musicians-and-singers"] : ["musicians-and-singers", "actors"]),
        "fishers-and-related-fishing-workers"]);
    }
  });

  it("expresses earlier hourly or annual pay in May 2025 dollars, preserving missing values", () => {
    const [design] = jobTrend("graphic-designers")!.roles;
    expect(inMay2025Dollars(design.wage2022)).toBeCloseTo(63776.98, 2);
    expect(inMay2025Dollars(29.05)).toBeCloseTo(31.95, 2);
    expect(inMay2025Dollars(null)).toBeNull();
    expect(inMay2025Dollars(0)).toBe(0);
    expect(design.wage2022).toBe(57990);
  });
});
