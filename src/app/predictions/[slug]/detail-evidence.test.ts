import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { getAllPredictions, getPredictionBySlug } from "@/lib/data-loader";
import { computeAggregate } from "@/lib/prediction-stats";
import type { EvidenceTier } from "@/lib/types";
import RelatedResearch, { studyFinding } from "./RelatedResearch";
import { detailEvidence } from "./detail-evidence";

const tiers: EvidenceTier[] = [1, 2, 3, 4];
const detail = (slug: string, selected: EvidenceTier[] = tiers) =>
  detailEvidence(getPredictionBySlug(slug)!, selected);

describe("evidence on research charts", () => {
  it("keeps company headcounts and all-cause forecasts out of displacement estimates", () => {
    for (const [slug, id, tier] of [
      ["financial-services-displacement", "wells-fargo-headcount-q3-2026", 1],
      ["financial-services-displacement", "jpmorgan-chase-headcount-q3-2026", 1],
      ["financial-services-displacement", "metaculus-financial-specialists-2026-12-24", 2],
      ["overall-us-displacement", "metaculus-labor-hub-2026-12-24", 2],
    ] as const) {
      expect(detail(slug, [tier]).related.some(r => r.source.id === id)).toBe(true);
      expect(getPredictionBySlug(slug)!.history.some(p => p.sourceIds.includes(id))).toBe(false);
    }
  });

  it("keeps comparisons out of the worker survey and firm formation estimates", () => {
    for (const [slug, id] of [
      ["genai-work-adoption", "indeed-yougov-ai-use-2026"],
      ["ai-business-formation", "agarwal-born-small-2026"],
      ["robots-physical-automation-displacement", "dobranschi-automation-gender-2026"],
    ]) {
      expect(detail(slug).related.some(r => r.source.id === id)).toBe(true);
      expect(getPredictionBySlug(slug)!.history.some(p => p.sourceIds.includes(id))).toBe(false);
    }
  });

  it("keeps Ramp marketplace spending out of the freelancer pay estimates", () => {
    const prediction = getPredictionBySlug("freelancer-rate-impact")!;
    const ramp = "ramp-freelance-velocity-2025";
    expect(prediction.history.some(point => point.sourceIds.includes(ramp))).toBe(false);
    expect(computeAggregate(prediction, tiers).mean).toBe(prediction.currentValue);
    const context = detail(prediction.slug).related.find(entry => entry.source.id === ramp);
    expect(context?.source.datePublished).toBe("2026-02-18");
    expect(context?.labels.join(" ")).toContain("0.14% in Q3 2025");
    const creative = getPredictionBySlug("creative-industry-displacement")!;
    const studies = creative.overlays?.filter(item =>
      item.sourceIds.some(id => id === ramp || id === "stevens-freelance-marketplace-2026")
    );
    expect(studies).toHaveLength(1);
    expect(studies?.[0].label).toContain("firm spending");
  });

  it("shows related research even where every estimate is a proxy", () => {
    const slug = "robots-physical-automation-displacement";
    const { panels, related } = detail(slug);
    expect(panels).toHaveLength(0);
    expect(related.length).toBeGreaterThan(0);
    expect(related.map(e => e.source.id)).toContain("anthropic-robots-physical-work-2026");
  });

  it("preserves separate software forecasts and excludes the unsupported BLS proxy", () => {
    const slug = "tech-sector-displacement";
    const { panels, related } = detail(slug);
    expect(panels.map(p => [p.kind, p.points.length])).toEqual([["projected", 3]]);
    expect(getPredictionBySlug(slug)!.history.some(p => p.sourceIds.includes("bls-programmer-employment-observed"))).toBe(false);
    expect(panels[0].points.map(point => [point.date, point.value])).toEqual([
      ["2026-04-20", 15.1], ["2026-12-13", 6.9], ["2026-12-22", 9],
    ]);
    expect(panels[0].points[1].finding?.summary).toContain("2030 than in 2025");
    expect(studyFinding(panels[0].points[0], slug, "%")).toContain("software occupations");
    expect(related[0].source.datePublished > panels[0].points[0].date).toBe(true);
    expect(related.at(-1)!.source.datePublished < panels[0].points[0].date).toBe(true);
    expect(related.find(r => r.source.id === "brookings-2024")?.source).toMatchObject({
      url: "https://www.brookings.edu/articles/new-data-show-no-ai-jobs-apocalypse-for-now/",
      datePublished: "2025-10-01",
    });
  });

  it("keeps teaching assistants and teachers separate and dates the K–12 forecast", () => {
    const { panels, sources } = detail("education-sector-displacement");
    const teachers = panels[0].points.find(p => p.finding?.label === "K–12 teachers")!;
    expect(teachers.value).toBe(0.8);
    expect(teachers.finding?.summary).toContain("2035 than in 2025");
    expect(sources.find(s => s.id === teachers.sourceIds[0])?.url).toBe("https://www.metaculus.com/labor-hub/");
    expect(panels[0].points.find(p => p.finding?.label === "Teacher assistants")?.value).toBe(0);
  });

  it("keeps company chat logs and experiments separate from the industry survey", () => {
    const slug = "customer-service-automation";
    const { related } = detail(slug);
    for (const id of [
      "klarna-prospectus-chat-june-2025", "klarna-20f-chat-2025",
      "alibaba-genai-customer-service-2026", "alibaba-agentic-ai-hitl-2026",
    ]) {
      expect(related.some(row => row.source.id === id)).toBe(true);
      expect(getPredictionBySlug(slug)!.history.some(point => point.sourceIds.includes(id))).toBe(false);
    }
    const article = related.find(row => row.source.id === "klarna-reversal-2025");
    expect(article?.source).toMatchObject({ evidenceTier: 3, datePublished: "2025-05-09" });
    expect(article?.labels[0]).toContain("22% decline was in company-wide headcount");
  });

  it("shows the Salesforce survey’s own expectation, never the Zendesk training rate as a forecast", () => {
    const slug = "customer-service-automation";
    const { panels, related, sources } = detail(slug);
    expect(panels.map(p => [p.kind, p.points.length])).toEqual([["observed", 1]]);
    expect(studyFinding(panels[0].points[0], slug, "%")).toContain("50% in 2027");
    expect(sources.find(s => s.id === panels[0].points[0].sourceIds[0])!.url)
      .toBe("https://www.salesforce.com/news/stories/state-of-service-report-announcement-2025/");
    const training = related.find(r => r.source.id === "zendesk-ai-cs-2026")!.source;
    expect(training.url).toBe("https://www.zendesk.com/blog/ai-customer-service-statistics/");
    expect(training.excerpt).toContain("training");
  });

  it("filters the panels, links and sources together without reverting to all tiers", () => {
    const slug = "customer-service-automation";
    expect(detail(slug, [1]).panels).toEqual([]);
    expect(detail(slug, [2]).panels.map(panel => panel.kind)).toEqual(["observed"]);
    expect(detail(slug, [3]).panels).toEqual([]);
    expect(detail(slug, []).related).toEqual([]);
    for (const prediction of getAllPredictions()) {
      for (const tier of tiers) {
        const { panels, related, sources } = detailEvidence(prediction, [tier]);
        expect(panels.flatMap(p => p.points).every(point => !point.isProxy && point.evidenceTier === tier)).toBe(true);
        expect(related.every(e => e.source.evidenceTier === tier && sources.includes(e.source))).toBe(true);
      }
    }
  });

  it("shows multiple series once and preserves every distinct finding with a dated source link", () => {
    const slug = "workforce-ai-exposure";
    const prediction = getPredictionBySlug(slug)!;
    const { panels, related } = detail(slug);
    expect(panels.map(panel => panel.kind)).toEqual(["observed", "projected"]);
    expect(new Set(related.map(row => row.source.id)).size).toBe(related.length);
    const html = renderToStaticMarkup(React.createElement(RelatedResearch, { slug, entries: related, highlight: vi.fn() }));
    for (const overlay of prediction.overlays!) {
      for (const id of overlay.sourceIds) {
        const row = related.find(item => item.source.id === id)!;
        expect(row.labels).toContain(overlay.label);
        expect(html).toContain('href="#source-' + id + '"');
        expect(html).toContain(row.source.datePublished);
      }
    }
  });
});
