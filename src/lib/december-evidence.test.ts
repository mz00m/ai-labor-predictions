import { expect, it } from "vitest";
import businesses from "@/data/predictions/displacement/white-collar-professional.json";
import finance from "@/data/predictions/displacement/financial-services.json";
import robots from "@/data/predictions/displacement/robots-physical-automation.json";
import registry from "@/data/confirmed-sources.json";
import { getWeeklyReport } from "./weekly-report";

it("distinguishes the employer reference weeks from the worker survey months", () => {
  const employers = getWeeklyReport("2026-12-19")!.comparison;
  expect(employers.source.id).toBe("census-btos-ai-cycle-202625");
  expect(employers.values).toEqual([["Nov 1, 2026", 25], ["Nov 15, 2026", 24.6], ["Nov 29, 2026", 24.7]]);
  const workers = getWeeklyReport("2026-12-26")!.comparison;
  expect(workers.measure).toContain("Employed U.S. adults ages 18–64");
  expect(workers.values).toEqual([["May 2026", 45.2], ["Aug 2026", 40.5], ["Nov 2026", 38.2]]);
  expect(workers.table?.url).toBe("https://www.genaiadoptiontracker.com/All_Results.xlsx");
});

it("keeps industry payroll revisions and robot sales outside job displacement estimates", () => {
  const payroll = "bls-employment-situation-nov-2026";
  for (const [chart, id, figure] of [
    [businesses, payroll, "17,000"],
    [finance, payroll, "5,000"],
    [robots, "ifr-service-robots-2026", "47%"],
  ] as const) {
    const source = registry.sources[id];
    expect(source.usedIn).toContain(chart.slug);
    expect(chart.sources.filter(s => s.id === id).map(s => s.url)).toEqual([source.url]);
    const context = chart.overlays.filter(o => o.sourceIds.includes(id));
    expect(context).toMatchObject([{ direction: "neutral", date: source.datePublished }]);
    expect(context[0].label).toContain(figure);
    expect(chart.history.some(p => p.sourceIds.includes(id))).toBe(false);
    if (id === payroll) {
      expect(context[0].label).toContain("preliminary");
      expect(chart.overlays.some(o => o.sourceIds.includes("bls-employment-situation-oct-2026"))).toBe(true);
    }
  }
});
