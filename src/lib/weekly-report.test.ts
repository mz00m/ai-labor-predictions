import { describe, expect, it } from "vitest";
import registry from "@/data/confirmed-sources.json";
import { getWeeklyReport, latestReport, weeklyDate, weeklyReports } from "./weekly-report";

describe("weekly jobs reports", () => {
  it("offers permanent issue links with the newest published report first", () => {
    const dates = weeklyReports.map((issue) => issue.date);
    expect(dates.length).toBeGreaterThan(1);
    expect(dates).toEqual([...new Set(dates)].sort().reverse());
    expect(latestReport).toBe(getWeeklyReport(dates[0]));
    expect(getWeeklyReport("2099-01-01")).toBeUndefined();
    expect(weeklyDate("2026-12-12")).toBe("December 12, 2026");
  });

  it("only links to verified releases from each dated week", () => {
    for (const { date, comparison, updates } of weeklyReports) {
      const end = new Date(date + "T00:00:00Z");
      expect(end.getUTCDay()).toBe(6);
      const start = new Date(end.getTime() - 6 * 86_400_000).toISOString().slice(0, 10);
      for (const { source } of [comparison, ...updates]) {
        const record = registry.sources[source.id];
        expect(record).toMatchObject({ verified: true, synthetic: false });
        expect(record.url).toMatch(/^https:\/\//);
        expect(record.datePublished >= start && record.datePublished <= date, source.id).toBe(true);
      }
    }
  });

  it("shows percentages on a common scale with a named period for each figure", () => {
    for (const { comparison } of weeklyReports) {
      expect(comparison.values.length).toBeGreaterThanOrEqual(2);
      expect(new Set(comparison.values.map(([period]) => period)).size).toBe(comparison.values.length);
      for (const [period, value] of comparison.values) {
        expect(period.trim()).not.toEqual("");
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(100);
      }
    }
  });

  it("keeps the young-worker checkpoints tied to their release and causal limits", () => {
    const issue = getWeeklyReport("2026-11-21")!;
    expect(issue.comparison.source.id).toBe("stanford-del-indicators-november-2026");
    expect(issue.comparison.values).toEqual([["Apr 2026", 3.3], ["Sep 2026", 3.5], ["Oct 2026", 4.2]]);
    expect(issue.summary).toContain("every age group under 35");
    expect(issue.summary).toContain("can’t isolate AI’s role");
  });

  it("keeps the December 9 Ramp data release intact, including the year-ago comparison", () => {
    const report = getWeeklyReport("2026-12-12")!;
    expect(report.comparison.source.id).toBe("ramp-ai-index-dec-2026");
    expect(report.comparison.values).toEqual([
      ["Nov 2025", 44.3], ["Oct 2026", 56.7], ["Nov 2026", 57.8],
    ]);
    expect(report.comparison.table?.url).toBe("https://fred.stlouisfed.org/data/RAMPAIALL");
  });
});
