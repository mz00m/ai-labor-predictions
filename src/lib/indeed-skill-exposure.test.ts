import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import catalog from "../data/confirmed-sources.json";
import chart from "../data/predictions/displacement/white-collar-professional.json";
import note from "../data/source-content/indeed-cnbc-radical-transform.json";

it("keeps Indeed’s posting shares separate from job loss estimates", () => {
  const id = "indeed-cnbc-radical-transform";
  const entry = catalog.sources[id];
  expect(entry.datePublished).toBe("2025-09-23");
  expect(new URL(entry.url).hostname).toBe("hiringlab.indeed.com");
  const { title, publisher, datePublished, url, excerpt } = entry;
  const sources = chart.sources.filter((source) => source.id === id);
  expect(sources).toHaveLength(1);
  expect(sources[0]).toMatchObject({ title, publisher, datePublished, url, excerpt });
  const markers = chart.overlays.filter((marker) => marker.sourceIds?.includes(id));
  expect(markers).toHaveLength(1);
  expect(markers[0]).toMatchObject({ direction: "neutral", date: datePublished });
  expect(markers[0].label.length).toBeLessThanOrEqual(100);
  for (const text of [markers[0].label, excerpt, note.keyFindings[0]]) {
    expect(text).toContain("26%");
    expect(text).toContain("postings");
  }
  const rows = readFileSync("public/work-in-2046/reading-index.csv", "utf8")
    .split("\n")
    .filter((line) => line.startsWith(id + ","));
  expect(rows).toHaveLength(1);
  expect(rows[0]).toContain([id, datePublished, publisher, title, url].join(","));
  expect(JSON.stringify([entry, markers, note, rows])).not.toMatch(/80%|radical transformation/i);
});
