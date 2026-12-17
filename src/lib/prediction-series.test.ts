import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET as collection } from "@/app/api/v1/predictions/route";
import { GET as detail } from "@/app/api/v1/predictions/[slug]/route";
import { GET as apiIndex } from "@/app/api/v1/route";
import { detailEvidence } from "@/app/predictions/[slug]/detail-evidence";
import { getAllPredictions, getPredictionBySlug } from "./data-loader";
import { chartSeries } from "./prediction-series";
import { buildPredictionStructuredData } from "./structured-data";
import type { DirectionalOverlay, HistoricalDataPoint, Source } from "./types";

const prediction = (slug: string) => getPredictionBySlug(slug)!;
const request = new NextRequest("https://jobsdata.ai/api/v1/predictions");
const body = async (slug: string) => (await detail(request, { params: Promise.resolve({ slug }) })).json();

describe("chart scope and export integrity", () => {
  it("keeps distinct measures out of the same time series, summaries and search observations", async () => {
    const charts = (await (await collection(request)).json()).predictions;
    const categories = (await (await apiIndex()).json()).categories;
    expect(charts).toHaveLength(getAllPredictions().length);
    for (const category of categories) {
      expect(category.count).toBeGreaterThan(0);
      expect(charts.filter((p: { category: string }) => p.category === category.id)).toHaveLength(category.count);
    }
    for (const row of charts) {
      const p = prediction(row.slug);
      const series = chartSeries(p);
      const data = await body(p.slug);
      expect(data.history).toHaveLength(p.history.length);
      expect(data.evidenceContext.archiveAggregate).toBe(!series.length);
      expect(row.seriesSummary).toEqual(data.seriesSummary);
      expect(data.comparablePublicPointCount).toBe(series.length);
      expect(series.every(point => !point.isProxy && point.sourceIds.length === 1)).toBe(true);
      const ld = buildPredictionStructuredData(p, "2026-12-13");
      if (!series.length || series[0].dataType === "projected") {
        expect(ld).toHaveLength(1);
        expect(JSON.stringify(ld)).not.toContain('"measuredValue"');
      } else {
        expect(ld[1]).toMatchObject({ observationDate: series.at(-1)!.date, measuredValue: { value: series.at(-1)!.value } });
      }
    }
  });

  it("keeps survey metadata and the denominator changes in the detailed export", async () => {
    const census = await body("ai-adoption-rate");
    expect(census.history.find((h: HistoricalDataPoint) => h.date === "2026-11-15")).toMatchObject({
      referenceStart: "2026-11-02", publishedOn: "2026-12-03",
      surveyCycle: "202624", standardErrorPP: 0.32, inChartSeries: true,
    });
    expect(census.history[0].inChartSeries).toBe(false);
    const calls = await body("earnings-call-ai-mentions");
    expect(calls.category).toBe("signals");
    expect(calls.seriesSummary.firstDate).toBe("2026-03-11");
    expect(calls.history[0].inChartSeries).toBe(false);
    expect((await body("genai-work-adoption")).seriesSummary).toMatchObject({
      firstDate: "2024-08-01", count: 9, latestValue: 40.5, sourceIds: ["fred-rps-genai-q3-2026"],
    });
  });

  it("exports Census headcount and hiring as separate firm responses outside the displacement estimates", async () => {
    const id = "census-btos-ai-cycle-202624";
    const { history, overlays, sources } = await body("overall-us-displacement");
    expect(history.some((p: HistoricalDataPoint) => p.sourceIds.includes(id))).toBe(false);
    expect(sources.filter((s: Source) => s.id === id)).toMatchObject([{ datePublished: "2026-12-03" }]);
    const responses = overlays.filter((o: DirectionalOverlay) => o.sourceIds.includes(id));
    expect(responses).toHaveLength(2);
    for (const response of responses) {
      expect(response).toMatchObject({ date: "2026-11-15", direction: "neutral" });
      expect(response.label).toContain("AI-using firms");
    }
    expect(responses.map((o: DirectionalOverlay) => o.label)).toEqual(expect.arrayContaining([
      expect.stringMatching(/88\.2%.*headcount.*6\.3%.*increase.*2\.3%.*decrease/),
      expect.stringMatching(/91\.4%.*hiring.*1\.9%.*increase.*2\.9%.*decrease/),
    ]));
  });

  it("keeps source labels and publications attached to independent study findings", () => {
    for (const p of getAllPredictions()) {
      if (["early-career-employment-decline", "overall-us-displacement", "median-wage-impact"].includes(p.slug)) continue;
      const { isSeries, visible, sources } = detailEvidence(p, [1,2,3,4]);
      if (isSeries) continue;
      for (const point of visible) {
        expect(point.sourceIds.every(id => sources.some(s => s.id === id))).toBe(true);
        if (visible.length > 1) {
          expect(point.finding?.label, p.slug).toBeTruthy();
          expect(point.finding?.summary, p.slug).toBeTruthy();
        }
      }
    }
  });

  it("preserves BIS capability scenarios instead of an unsupported midpoint or confidence interval", async () => {
    const data = await body("workforce-ai-exposure");
    const bis = data.history.filter((p: HistoricalDataPoint) => p.sourceIds.includes("auer-bis-skills-exposure-2024"));
    expect(bis.map((p: HistoricalDataPoint) => p.value)).toEqual([17,36]);
    expect(bis.every((p: HistoricalDataPoint) => p.confidenceLow == null && p.confidenceHigh == null)).toBe(true);
    expect(data.seriesSummary).toBeNull();
  });
});
