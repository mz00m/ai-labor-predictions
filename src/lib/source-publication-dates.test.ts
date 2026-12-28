import { describe, expect, it } from "vitest";
import registry from "@/data/confirmed-sources.json";
import readings from "@/data/reading-list.json";
import adoption from "@/data/predictions/adoption/ai-adoption-rate.json";
import overall from "@/data/predictions/displacement/overall.json";
import tech from "@/data/predictions/displacement/tech-sector.json";
import { readingArchiveWeek } from "./weekly-editorial";

const flight = registry.sources["citadel-intelligence-crisis-2026"];
const shah = registry.sources["citadel-ai-capex-neutral-2026"];

describe("Citadel Securities publication dates", () => {
  it("files Flight by publication week while retaining the date he was featured", () => {
    const article = readings.articles.find(({ url }) => url === flight.url);
    expect(article).toMatchObject({
      author: "Frank Flight", date: "2026-02-24", weekFeatured: "2026-03-03",
    });
    expect(readingArchiveWeek(flight.datePublished)).toBe("2026-02-23");
  });

  for (const [chart, source, date] of [
    [overall, flight, "2026-02-24"],
    [tech, flight, "2026-02-24"],
    [adoption, shah, "2026-03-02"],
  ] as const) {
    it(`keeps the citation and annotation aligned on ${chart.slug}`, () => {
      expect(source.datePublished).toBe(date);
      expect(chart.sources.find(row => row.id === source.id)).toMatchObject({
        url: source.url, datePublished: date, dateAdded: "2026-03-07",
      });
      expect(chart.overlays.filter(row => row.sourceIds.includes(source.id)))
        .toEqual([expect.objectContaining({ date })]);
    });
  }
});
