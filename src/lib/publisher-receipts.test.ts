import { expect, it } from "vitest";
import registry from "@/data/confirmed-sources.json";
import creative from "@/data/predictions/displacement/creative-industry.json";
import tech from "@/data/predictions/displacement/tech-sector.json";
import finance from "@/data/predictions/displacement/financial-services.json";
import formation from "@/data/predictions/adoption/ai-business-formation.json";
import wages from "@/data/predictions/wages/median-wage-impact.json";
import survey from "@/data/source-content/queen-mary-turing-freelancer-2025.json";
import early from "@/data/source-content/otis-clarke-genai-entrepreneurs-rct-2024.json";
import revised from "@/data/source-content/otis-kenyan-entrepreneurs-2023.json";

it("separates the job security answers from work quality and workshops", () => {
  const row = creative.overlays.find(o => o.sourceIds.includes(survey.id))!;
  expect(row.label).toContain(`${49 + 19}%`);
  expect(row.label).not.toMatch(/73%|freelancers/);
  expect(survey.abstract).toContain(`${151 + 132} responses`);
  expect(survey.abstract).toContain("73% figure concerns a change in work quality");
});

it("keeps the experiment and industry comparison in their original units", () => {
  const study = registry.sources["cui-microsoft-copilot-2025"];
  expect(study.url).toContain("abstract_id=4945566");
  expect(study.excerpt).toContain("10.3 percentage points");
  expect(tech.overlays.find(o => o.sourceIds.includes(study.id))?.label)
    .toContain(`${Math.round(26.08)}% more tasks`);
  const row = finance.overlays.find(o => o.sourceIds.includes("pwc-ai-jobs-barometer-finance-2025"));
  expect(row?.label).toMatch(/27%.*industries.*8\.5%/);
});

it("keeps two citations to the same Kenya trial out of both forecast histories", () => {
  const records = [registry.sources["otis-clarke-genai-entrepreneurs-rct-2024"], registry.sources["otis-kenyan-entrepreneurs-2023"]];
  expect(records.map(s => s.datePublished)).toEqual(["2024-01-17", "2025-10-03"]);
  expect(records[0].url).toBe(records[1].url);
  for (const [chart, summary] of [[formation, early], [wages, revised]] as const) {
    expect(summary.abstract).toContain("no statistically significant average effect");
    expect(summary.abstract).toContain("lower for");
    expect(chart.history.some(point => point.sourceIds.includes(summary.id))).toBe(false);
    expect(chart.overlays.filter(o => o.sourceIds.includes(summary.id))).toHaveLength(1);
  }
});
