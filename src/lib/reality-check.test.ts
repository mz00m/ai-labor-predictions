import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import RealityCheck from "@/app/reality-check/page";
import { GET } from "@/app/api/v1/reality-check/route";
import { comparisons, cps, evidence, readings, realityCheck } from "./reality-check";
import { getPredictionBySlug } from "./data-loader";
import { payroll } from "./early-career-evidence";

describe("AI jobs reality check", () => {
  it("matches all 16 EIG Figure 4 readings and assigns no exposure to older groups", () => {
    expect(comparisons.map(g => [
      g.age, g.sex, g.bachelors, +g["2019"].employed.toFixed(1),
      +g.throughNov2026.employed.toFixed(1), g.exposure,
    ])).toEqual([
      ["22–29", "Men", false, 78.2, 76.5, 0.236],
      ["22–29", "Men", true, 85.0, 85.4, 0.471],
      ["22–29", "Women", false, 67.7, 65.4, 0.311],
      ["22–29", "Women", true, 82.8, 81.7, 0.427],
      ["30–54", "Men", false, 83.6, 82.9, null],
      ["30–54", "Men", true, 93.2, 92.8, null],
      ["30–54", "Women", false, 67.4, 68.6, null],
      ["30–54", "Women", true, 82.0, 83.3, null],
    ]);
  });

  it("accounts for nonparticipation and uses changes before rounding", () => {
    for (const g of comparisons) {
      for (const r of [g["2019"], g.throughNov2026]) {
        expect(r.employed + r.unemployed + r.outsideLaborForce).toBeCloseTo(100, 5);
        expect(r.personMonths).toBeGreaterThan(0);
      }
      expect(g.unemploymentContributionPP + g.participationContributionPP).toBeCloseTo(g.employmentChangePP, 5);
    }
    expect(comparisons[2].employmentChangePP).toBeCloseTo(-2.281194, 5);
    expect(comparisons[2].participationContributionPP).toBeCloseTo(-1.531866, 5);
    expect(comparisons[4].employmentChangePP.toFixed(1)).toBe("-0.6");
  });

  it("credits the inspiring post directly beside the chart, separately from the data", () => {
    const html = renderToStaticMarkup(React.createElement(RealityCheck));
    const credit = html.slice(html.indexOf('id="compare"'), html.indexOf('id="exposure"'));
    expect(credit).toContain('href="https://agglomerations.eig.org/p/ten-facts-about-the-job-market-for">Ten Facts about the Job Market for Twenty-Somethings</a>');
    expect(credit).toContain("Ben Glasner, Nathan Goldschlag and Cardiff Garcia");
    expect(credit).toContain("Economic Innovation Group");
    expect(credit).toContain(cps);
    expect(html).toContain("2.9 percentage points");
    expect(payroll.values.find(([date]) => date === "Nov 2026")![1] - payroll.leastExposed).toBeCloseTo(2.9);
  });

  it("links each Econvitals original and distinguishes the peak, trend and personal essay", () => {
    const html = renderToStaticMarkup(React.createElement(RealityCheck));
    const credit = html.slice(html.indexOf('id="baselines"'), html.indexOf('id="employers"'));
    for (const item of Object.values(realityCheck.furtherReading)) {
      expect(credit).toContain('href="' + item.url + '">' + item.title + '</a>');
      expect(new URL(item.url).origin).toBe("https://econvitals.org");
      expect(new URL(item.url).search).toBe("");
      expect(credit).toContain(item.author);
      expect(credit).toContain(item.publication);
    }
    expect(credit).toContain("About 5% below the peak");
    expect(credit).toContain("About 10% below trend");
    expect(credit).toContain("personal essay");
  });

  it("publishes a traceable dataset and separates all seven types of measurements", async () => {
    expect(readings.map(r => r.id)).toEqual(["employment", "hiring", "announcements", "wages", "productivity", "creation", "forecast"]);
    expect(readings.slice(2).map(r => r.display)).toEqual(["142,393", "−0.7%", "+2.4%", "7,381,000", "−1.7%"]);
    for (const reading of readings) {
      expect(reading.source.url).toMatch(/^https:\/\//);
      expect(reading.source.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(reading.limit.length).toBeGreaterThan(20);
    }
    const response = GET();
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(await response.json()).toEqual(realityCheck);
  });

  it("keeps employment shares, forecasts and foreign trials outside displacement estimates", () => {
    for (const slug of ["early-career-employment-decline", "overall-us-displacement"]) {
      const history = getPredictionBySlug(slug)!.history.flatMap(point => point.sourceIds);
      for (const item of [evidence.eig, evidence.exposure, evidence.timing, evidence.oecd, evidence.korea, evidence.swiss]) {
        expect(history).not.toContain(item.id);
      }
    }
  });
});
