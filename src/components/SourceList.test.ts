import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getPredictionBySlug } from "@/lib/data-loader";
import type { DirectionalOverlay, Source } from "@/lib/types";
import SourceList from "./SourceList";

describe("chart citations", () => {
  it("gives a restricted note a reachable library link without an empty source URL", () => {
    const source = getPredictionBySlug("median-wage-impact")!.sources.find(s => s.id === "goldman-productivity-growth-forecast-2026")!;
    const html = renderToStaticMarkup(React.createElement(SourceList, { sources: [source], selectedTiers: [2] }));
    expect(html).toContain(source.accessNote);
    expect(html).not.toContain('href=""');
    expect(html).toContain(`id="source-${source.id}"`);
    expect(html).toContain(`href="/research#source-${source.id}"`);
  });

  it("retains each distinct finding while preserving a month-only publication date", () => {
    const source: Source = { id: "a", title: "Example", url: "https://example.org", publisher: "Publisher", evidenceTier: 1, datePublished: "2026-09" };
    const overlays = ["Initial finding", "Second finding", "Second finding"].map((label): DirectionalOverlay => ({
      sourceIds: [source.id], label, date: source.datePublished, direction: "neutral", evidenceTier: source.evidenceTier,
    }));
    const html = renderToStaticMarkup(React.createElement(SourceList, { sources: [source], selectedTiers: [1], overlays }));
    expect(html).toContain("Initial finding");
    expect(html.match(/Second finding/g)).toHaveLength(1);
    expect(html).toContain("Sep 2026");
    expect(html).not.toContain("Sep 1, 2026");
  });
});
