import { describe, expect, it } from "vitest";
import readingList from "@/data/reading-list.json";
import registry from "@/data/confirmed-sources.json";
import { getWeeklyEditorial, picksForWeek, readingArchiveWeek, curatedPicks, currentFeaturedWeek } from "./weekly-editorial";

describe("weekly editorial editions", () => {
  it("preserves five curated picks per edition and keeps discovery separate from publication", () => {
    expect(curatedPicks(currentFeaturedWeek)).toHaveLength(5);
    const picks = curatedPicks("2026-12-20");
    expect(picks).toHaveLength(5);
    expect(curatedPicks("2026-12-13")).toHaveLength(5);
    expect(picks.map(p => p.foundOn)).toEqual([...picks.map(p => p.foundOn)].sort().reverse());
    expect(picks.find(p => p.url.includes("directed-search-with-ai"))).toMatchObject({ date: "2026-11-23", foundOn: "2026-12-23" });
  });
  it("keeps the December 27 selection dates distinct from earlier article dates", () => {
    const picks = curatedPicks("2026-12-27");
    expect(picks).toHaveLength(5);
    expect(new Set(picks.map(p => p.url)).size).toBe(5);
    expect(picks.find(p => p.url === "https://arxiv.org/abs/2611.05417")).toMatchObject({
      date: "2026-10-31", foundOn: "2026-12-27",
    });
    expect(getWeeklyEditorial("2026-12-27")?.changed.sourceUrl).toContain("EconPol_PolicyReport_61");
    expect(curatedPicks("2026-12-20")).toHaveLength(5);
  });

  it("features Jason Dana's commentary by discovery date without changing its publication week", () => {
    const picks = curatedPicks("2026-12-27");
    expect(picks).toHaveLength(5);
    expect(picks[0]).toMatchObject({
      title: "The Jetsons Paradox", author: "Jason Dana", url: "https://jasondana2.substack.com/p/the-jetsons-paradox",
      date: "2026-12-08", foundOn: "2026-12-31",
    });
    expect(picks[0].summary).toContain("not an employment forecast");
    const essay = readingList.articles.find(a => a.url === picks[0].url)!;
    expect(essay).toMatchObject({ title: "The Jetsons Paradox", date: "2026-12-08", tier: 3, format: "Commentary" });
    expect(readingArchiveWeek(essay.date)).toBe("2026-12-06");
    expect(readingList.articles.some(a => a.url === "https://www150.statcan.gc.ca/n1/pub/11-621-m/11-621-m2026013-eng.htm")).toBe(true);
  });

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

  it("only includes distinct picks published during the displayed week", () => {
    const study = { url: "https://zenodo.org/records/25044934" };
    const old = { url: "https://arxiv.org/abs/2612.08082" };
    const unknown = { url: "https://example.org/missing" };
    expect(picksForWeek("2026-12-06", [old, study, study, unknown])).toEqual([
      { ...study, date: "2026-12-10" },
    ]);
  });

  it("keeps new survey and placement evidence distinct from employment forecasts", () => {
    const ids = ["strada-entry-level-hiring-fall-2026", "asa-bullhorn-ai-placement-mix-nov2026", "boston-fed-ai-expectations-dec2026", "nyfed-ai-exposure-pessimism-dec2026", "world-bank-poland-ai-workforce-readiness-dec2026", "levanon-bgi-midwest-ai-companies-2026"] as const;
    for (const id of ids) {
      expect(registry.sources[id]).toMatchObject({ contextOnly: true, usedIn: [], verified: true });
      const source = registry.sources[id];
      expect(picksForWeek("2026-12-13", [{ url: source.url }])).toEqual([{ url: source.url, date: source.datePublished }]);
    }
  });

  it("links the right dated version of a recurring tracker", () => {
    const tracker = { url: "https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/" };
    expect(picksForWeek("2026-12-13", [tracker])).toEqual([{ ...tracker, date: "2026-12-17" }]);
    expect(picksForWeek("2026-11-30", [tracker])).toEqual([{ ...tracker, date: "2026-12-01" }]);
  });

  it("keeps the November study in its original week despite its December discovery", () => {
    const paper = readingList.articles.find((a) => a.url === "https://arxiv.org/abs/2612.08082")!;
    expect(readingArchiveWeek(paper.date)).toBe("2026-11-16");
    expect(readingArchiveWeek(paper.foundOn!)).toBe("2026-12-06");
    expect(getWeeklyEditorial("2026-12-06")).toBeUndefined();
  });

  it("keeps historical Monday editions and starts new editions on Sunday", () => {
    expect(readingArchiveWeek("2026-10-23")).toBe("2026-10-19");
    expect(readingArchiveWeek("2026-12-05")).toBe("2026-11-30");
    expect(readingArchiveWeek("2026-12-06")).toBe("2026-12-06");
    expect(readingArchiveWeek("2026-12-12")).toBe("2026-12-06");
    expect(readingArchiveWeek("2026-12-13")).toBe("2026-12-13");
    expect(readingArchiveWeek("2027-01-01")).toBe("2026-12-27");
  });

  it("records distinct primary sources and exact release dates", () => {
    const note = getWeeklyEditorial(readingArchiveWeek("2026-12-01"))!;
    expect(note.changed.sourceUrl).toBe("https://www.bls.gov/news.release/archives/jolts_12012026.htm#jolts_table5");
    expect(note.unchanged.sourceUrl).toMatch(/^https:\/\/budgetlab\.yale\.edu\//);
    expect(note.changed.released).toBe("2026-12-01");
    expect(note.unchanged.released).toBe("2026-12-01");
  });
});
