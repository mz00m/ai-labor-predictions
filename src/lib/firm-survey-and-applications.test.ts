import { describe, expect, it } from "vitest";
import registry from "@/data/confirmed-sources.json";
import adoption from "@/data/predictions/adoption/ai-adoption-rate.json";
import formation from "@/data/predictions/adoption/ai-business-formation.json";

const survey = registry.sources["ny-fed-ai-adoption-2025"];
const article = registry.sources["a16z-bofa-solopreneur-2026"];

describe("Regional AI use and business applications", () => {
  it("links the New York Fed’s regional survey and scopes both denominators", () => {
    expect(survey.url).toContain("/2025/09/are-businesses-scaling-back-hiring-due-to-ai/");
    expect(survey.datePublished).toBe("2025-09-04");
    expect(survey.excerpt).toContain("New York and northern New Jersey");
    expect(survey.excerpt).toContain("Among service firms using AI");
  });

  it("dates the commentary separately from the bank report and distinguishes the subset", () => {
    expect(article.url).toContain("/charts-of-the-week-learning-to-weld");
    expect(article.datePublished).toBe("2026-03-20");
    expect(article.excerpt).toContain("high-propensity business applications rose");
    expect(article.excerpt).toContain("subset listing a first payroll date fell");
  });

  for (const [chart, source, direction] of [
    [adoption, survey, "up"], [formation, article, "neutral"],
  ] as const) {
    it(`keeps ${source.id} as context on ${chart.slug}`, () => {
      expect(chart.sources.find(row => row.id === source.id)).toMatchObject({
        datePublished: source.datePublished, title: source.title, url: source.url,
        publisher: source.publisher, excerpt: source.excerpt,
      });
      expect(chart.overlays.filter(row => row.sourceIds.includes(source.id)))
        .toEqual([expect.objectContaining({ date: source.datePublished, direction })]);
      expect(chart.history.some(row => row.sourceIds.includes(source.id))).toBe(false);
    });
  }
});
