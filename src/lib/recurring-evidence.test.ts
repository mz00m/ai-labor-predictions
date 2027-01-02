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

it("uses the BLS announcement date, not the May reference month, for the OEWS sweep", async () => {
  const { parseNextExpected } = await import("../../scripts/adapters/recurring-series");
  const series = recurring.series.find(s => s.id === "bls-oews")!;
  expect(parseNextExpected(series.nextExpected)?.toISOString().slice(0, 10)).toBe("2027-04-08");
  expect(series.lastIngested.date).toBe("2026-05-15");
  expect(series.coverage).toBe("May 2025");
  expect(series.sweepNote).toContain("https://www.bls.gov/oes/notices/2026/may-2026-estimates.htm");
  const feed = recurringEvidence(Date.parse("2026-12-31")).find(s => s.id === series.id)!;
  expect(feed.checked).toBe("2026-12-31");
});

it("tracks the next annual BLS releases without changing the ingested observation period", async () => {
  const { parseNextExpected } = await import("../../scripts/adapters/recurring-series");
  const college = recurring.series.find(s => s.id === "bls-college-enrollment-work-recent-graduates")!;
  const workExperience = recurring.series.find(s => s.id === "bls-work-experience-population")!;
  expect(parseNextExpected(college.nextExpected)?.toISOString().slice(0, 10)).toBe("2027-04-22");
  expect(parseNextExpected(workExperience.nextExpected)?.toISOString().slice(0, 10)).toBe("2027-12-17");
  expect(college.lastIngested.date).toBe("2026-12-16");
  expect(workExperience.lastIngested.date).toBe("2026-12-18");
  expect(college.lastIngested.sourceId).toBe("bls-recent-graduates-december-2025");
  expect(workExperience.lastIngested.sourceId).toBe("bls-work-experience-population-2025");
});
