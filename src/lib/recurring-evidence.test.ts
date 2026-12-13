import { it, expect } from "vitest";
import { intervals, needsReview, recurringEvidence } from "./recurring-evidence";
import recurring from "@/data/recurring-sources.json";

it("distinguishes publication age, last review and invalid dates", () => {
  const now = Date.parse("2026-12-13");
  expect(needsReview("monthly", "2026-09-10", undefined, now)).toBe(true);
  expect(needsReview("monthly", "2026-09-10", "2026-12-10", now)).toBe(false);
  expect(needsReview("monthly", "2026-12-14", undefined, now)).toBe(true);
  expect(needsReview("annual", "unknown", "2026-12-10", now)).toBe(true);
});

it("includes every feed, validates targets and keeps unreviewed internal notes off the page", () => {
  const feeds = recurringEvidence();
  expect(new Set(feeds.map(f => f.id)).size).toBe(recurring.series.length);
  for (const feed of feeds) {
    expect(intervals[feed.cadence]).toBeDefined();
    expect(feed.url).toMatch(/^https:\/\//);
    expect(feed.releaseUrl || feed.title !== feed.name).toBeTruthy();
    const original = recurring.series.find(s => s.id === feed.id)!;
    for (const slug of original.targetGraphs) expect(feed.links.some(l => l.href === "/predictions/" + slug)).toBe(true);
    expect(feed).not.toHaveProperty("sweepNote");
  }
});
