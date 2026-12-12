import { expect, test } from "vitest";
import { bar, occupations } from "./creative-occupations";

test("keeps annual openings distinct from the change in jobs over a decade", () => {
  expect(new Set(occupations.map(job => job.soc)).size).toBe(13);
  expect(occupations.find(job => job.soc === "27-1024")).toMatchObject({
    jobs2025: 253_100, jobs2035: 248_800, openings: 16_000, change: -1.7,
  });
  for (const job of occupations) {
    expect(Math.sign(job.jobs2035 - job.jobs2025)).toBe(Math.sign(job.change));
    expect(job.openings).toBeGreaterThan(0);
  }
});

test("draws equal gains and losses on opposite sides of zero", () => {
  expect(bar(-3.5)).toEqual({ left: "25%", width: "25%" });
  expect(bar(0)).toEqual({ left: "50%", width: "0%" });
  expect(bar(3.5)).toEqual({ left: "50%", width: "25%" });
});
