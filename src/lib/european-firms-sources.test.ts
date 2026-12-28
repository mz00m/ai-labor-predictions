import { describe, expect, it } from "vitest";
import registry from "@/data/confirmed-sources.json";
import employment from "@/data/predictions/displacement/overall.json";
import skills from "@/data/predictions/wages/high-skill-premium.json";
import wages from "@/data/predictions/wages/median-wage-impact.json";
import readings from "@/data/reading-list.json";

const paper = registry.sources["aldasoro-bis-eu-firms-ai-2026"];
const column = registry.sources["cepr-ai-productivity-jobs-europe-2026"];

describe("Aldasoro and colleagues on European firms", () => {
  it("distinguishes the original paper from the authors’ later column", () => {
    expect(paper.url).toContain("/working-paper-1325-");
    expect(paper.datePublished).toBe("2026-01-23");
    expect(column.datePublished).toBe("2026-02-17");
    expect(readings.articles.find(row => row.url === column.url)).toMatchObject({
      date: column.datePublished, weekFeatured: "2026-02-24",
    });
    expect(employment.sources.find(row => row.id === column.id)?.excerpt).toContain("1325");
  });

  for (const [chart, source] of [
    [employment, paper], [employment, column], [skills, column], [wages, column],
  ] as const) {
    it(`uses ${source.publisher} as context on ${chart.slug}`, () => {
      expect(chart.sources.find(row => row.id === source.id)).toMatchObject({
        datePublished: source.datePublished, title: source.title, url: source.url,
      });
      expect(chart.overlays.filter(row => row.sourceIds.includes(source.id)))
        .toEqual([expect.objectContaining({ date: source.datePublished, direction: "neutral" })]);
      expect(chart.history.some(row => row.sourceIds.includes(source.id))).toBe(false);
    });
  }
});
