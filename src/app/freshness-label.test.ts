import { expect, test } from "vitest";
import { freshnessLabel } from "./freshness-label";

test("uses the real update date and distinguishes today, yesterday and older", () => {
  expect(freshnessLabel("2026-12-06", new Date("2026-12-07T01:04:03Z"))).toEqual({ prefix: "Updated today, ", date: "Dec. 6" });
  expect(freshnessLabel("2026-12-05", new Date("2026-12-07T01:04:03Z"))).toEqual({ prefix: "Updated yesterday, ", date: "Dec. 5" });
  expect(freshnessLabel("2026-12-05", new Date("2026-12-07T05:00:00Z"))).toEqual({ prefix: "Updated ", date: "Dec. 5" });
});

test("works over Eastern midnight, daylight savings and the new year", () => {
  expect(freshnessLabel("2026-11-01", new Date("2026-11-02T04:59:59Z")).prefix).toBe("Updated today, ");
  expect(freshnessLabel("2026-11-01", new Date("2026-11-02T05:00:00Z")).prefix).toBe("Updated yesterday, ");
  expect(freshnessLabel("2026-12-31", new Date("2027-01-01T15:00:00Z")).prefix).toBe("Updated yesterday, ");
  expect(freshnessLabel("2026-12-30", new Date("2027-01-01T15:00:00Z")).date).toBe("Dec. 30, 2026");
  expect(freshnessLabel("2026-12-06")).toEqual({ prefix: "Updated ", date: "Dec. 6" });
});


test("compact homepage label keeps the date without relative filler", () => {
  expect(freshnessLabel("2026-12-31", new Date("2026-12-31T15:00:00Z"), true)).toEqual({ prefix: "Updated ", date: "Dec. 31" });
  expect(freshnessLabel("2026-12-31", new Date("2027-01-01T15:00:00Z"), true)).toEqual({ prefix: "Updated ", date: "Dec. 31, 2026" });
});
