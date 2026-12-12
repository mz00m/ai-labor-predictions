import { describe, expect, it } from "vitest";
import readingList from "@/data/reading-list.json";
import registry from "@/data/confirmed-sources.json";
import { getWeeklyEditorial, readingArchiveWeek } from "./weekly-editorial";

describe("weekly editorial editions", () => {
  it("keeps commentary separate from the evidence linked alongside it", () => {
    const sources = Object.values(registry.sources);
    const paired = readingList.articles.filter((article) => article.companion);
    expect(paired.length).toBeGreaterThan(0);
    for (const article of paired) {
      expect(article.url).not.toBe(article.companion!.url);
      expect(sources.find((s) => s.url === article.url)).toMatchObject({
        contextOnly: true, usedIn: [], evidenceTier: article.tier,
      });
      expect(sources.find((s) => s.url === article.companion!.url)).toMatchObject({
        verified: true, synthetic: false,
      });
    }
  });

  it("keeps an explicit Sunday edition and its readings together in the archive", () => {
    const week = "2026-12-06";
    expect(getWeeklyEditorial(week)).toBeDefined();
    expect(readingArchiveWeek(week)).toBe(week);
    const readings = readingList.articles.filter((article) => article.weekFeatured === week);
    expect(readings.length).toBeGreaterThan(0);
    expect(readings.every((article) => readingArchiveWeek(article.weekFeatured) === week)).toBe(true);
  });

  it("preserves historical Monday grouping and does not show notes for unrelated weeks", () => {
    expect(readingArchiveWeek("2026-10-23")).toBe("2026-10-19");
    expect(readingArchiveWeek("2026-12-13")).toBe("2026-12-07");
    expect(getWeeklyEditorial("2026-12-13")).toBeUndefined();
  });

  it("records distinct primary sources and exact release dates", () => {
    const note = getWeeklyEditorial("2026-12-06")!;
    expect(note.changed.sourceUrl).toBe("https://www.bls.gov/news.release/archives/jolts_12012026.htm#jolts_table5");
    expect(note.unchanged.sourceUrl).toMatch(/^https:\/\/budgetlab\.yale\.edu\//);
    expect(note.changed.released).toBe("2026-12-01");
    expect(note.unchanged.released).toBe("2026-12-01");
  });
});
