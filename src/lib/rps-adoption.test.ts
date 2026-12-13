import { expect, it } from "vitest";
import { getPredictionBySlug } from "./data-loader";
import survey from "@/data/rps-tracker.json";

it("uses the same published worker rates in the chart, history and comparisons", () => {
  const history = getPredictionBySlug("genai-work-adoption")!.history;
  const wave = history.filter(p => p.sourceIds.includes("fred-rps-genai-q3-2026"));
  expect(wave.map(p => p.value)).toEqual([33.3, 31, 32.7, 35.1, 37.4, 40.6, 42.8, 45.2, 40.5]);
  for (const row of wave) {
    const quarter = "Q" + Math.ceil(Number(row.date.slice(5, 7)) / 3) + " " + row.date.slice(0, 4);
    expect(survey.series.find(p => p.quarter === quarter)?.work).toBe(row.value);
  }
});
