import { describe, expect, it } from "vitest";
import { getAllOccupationSlugs, getScorecardSlugs } from "./assessment/scorecard";
import { getAllPredictions, getPredictionBySlug } from "./data-loader";
import { chartSeries } from "./prediction-series";
import { shareDetail } from "./share-details";
import { predictionShareDetail } from "./share-prediction";
import { usEmploymentTitle } from "./us-employment-evidence";
import { wageTitle } from "./wage-evidence";
import { latestReport, weeklyDate, weeklyReports } from "./weekly-report";

describe("dynamic share cards", () => {
  it("recognizes only exact public paths and existing records", () => {
    for (const path of [
      "jobs/software-developers", "//jobs/software-developers", "/jobs/software-developers/",
      "/jobs/software-developers?via=share", "/jobs/software-developers#tasks", "/jobs/unknown",
      "/jobs/../weekly", "/weekly/", "/weekly/2020-01-01", "/weekly/extra/path",
      "/predictions/constructor", "/scorecard/no-such-job", "/assessment/s/secret",
    ]) expect(shareDetail(path), path).toBeUndefined();
  });

  it("uses the same title across job views and skips redirected scorecards", () => {
    const valid = new Set(getScorecardSlugs());
    for (const slug of getAllOccupationSlugs()) {
      const job = shareDetail("/jobs/" + slug);
      expect(job?.section).toBe(slug === "military-careers" ? "Careers" : "Pay & careers");
      expect(shareDetail("/occupation-exposure/" + slug)).toEqual({ title: job?.title, section: "AI exposure" });
      expect(shareDetail("/scorecard/" + slug)).toEqual(valid.has(slug)
        ? { title: job?.title, section: "Job scorecard" } : undefined);
    }
  });

  it("separates annual and hourly pay, grouped jobs and unavailable data", () => {
    expect(shareDetail("/jobs/registered-nurses")?.note).toContain("median annual pay");
    expect(shareDetail("/jobs/actors")?.note).toContain("median hourly pay");
    expect(shareDetail("/jobs/software-developers")?.note).toContain("jobs across");
    expect(shareDetail("/jobs/military-careers")?.note).toBeUndefined();
  });

  it("identifies each issue by its original headline and week ending", () => {
    expect(shareDetail("/weekly")).toEqual(shareDetail("/weekly/" + latestReport.date));
    for (const report of weeklyReports) {
      expect(shareDetail("/weekly/" + report.date)).toEqual({
        title: report.headline, section: "Weekly report", note: "Week ending " + weeklyDate(report.date),
      });
    }
  });

  it("keeps the page title and withholds statistics for forecasts and mixed studies", () => {
    expect(shareDetail("/predictions/overall-us-displacement")?.title).toBe(usEmploymentTitle);
    expect(shareDetail("/predictions/median-wage-impact")?.title).toBe(wageTitle);
    for (const prediction of getAllPredictions()) {
      const detail = shareDetail("/predictions/" + prediction.slug);
      expect(detail?.title).toBeTruthy();
      expect(detail?.section).toBeTruthy();
      const latest = chartSeries(prediction).at(-1);
      if (latest?.dataType !== "observed") expect(detail?.note).toBeUndefined();
      else expect(detail?.note).toContain(latest.value + "%");
    }
  });

  it("labels reporting periods independently of release dates and revision vintages", () => {
    // Limit the fixtures to a known vintage so future releases can extend the series.
    function note(slug: string, end: string) {
      const chart = getPredictionBySlug(slug)!;
      return predictionShareDetail({ ...chart, history: chart.history.filter(p => p.date <= end) }).note;
    }
    expect(note("ai-adoption-rate", "2026-11-15")).toContain("24.6% of U.S. nonfarm employers · Nov 2–15, 2026 · Census BTOS");
    expect(note("genai-work-adoption", "2026-05-01")).toMatch(/U.S. workers 18–64.*Q2 2026.*RPS/);
    expect(note("earnings-call-ai-mentions", "2026-09-14")).toContain("67% of S&P 500 earnings calls · Q2 2026 · FactSet");
  });
});
