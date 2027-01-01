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

  it("keeps the original April new-work entry and links the final May journal", () => {
    const source = getPredictionBySlug("high-skill-wage-premium")!.sources.find(s => s.id === "autor-new-work-2026")!;
    const html = renderToStaticMarkup(React.createElement(SourceList, { sources: [source], selectedTiers: [1] }));
    expect(html).toContain('href="https://mitstonecenter.substack.com/p/what-makes-new-work-different-from"');
    expect(html).toContain('href="https://doi.org/10.1146/annurev-economics-092325-041649"');
    expect(html).toContain('dateTime="2026-04-24"');
    expect(html).toContain("Published journal article (May 26, 2026)");
    expect(html).toContain("3.79 log points");
    expect(html).toContain("associations, not causal");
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
