import { expect, test } from "vitest";
import snapshot from "@/data/labor-market-watch.json";
import { benchmark, quarters, series, segments, source } from "./industry";
import { GET } from "./industry-rates.csv/route";

test("industry pairs align to the benchmark calendar and stay within chart scales", () => {
  expect(quarters).toHaveLength(12);
  expect(Object.keys(series)).toHaveLength(16);
  expect(Object.values(series).flat()).toHaveLength(187);
  for (const [name, rows] of Object.entries(series)) {
    const dates = rows.map(r => r.quarter);
    expect(dates).toEqual(quarters.filter(q => dates.includes(q)));
    expect(rows).toHaveLength(name === "Mining and logging" ? 7 : 12);
    expect(rows.every(r => r.adoption > 0 && r.adoption <= 60 && r.hires >= 0 && r.hires <= 8 && r.layoffs >= 0 && r.layoffs <= 8)).toBe(true);
  }
});

test("adoption breaks at the change in wording and missing quarters never connect", () => {
  expect(segments(series[benchmark], "adoption").map(run => run.length)).toEqual([8, 4]);
  expect(segments(series[benchmark], "hires")).toHaveLength(1);
  expect(segments(series["Mining and logging"], "layoffs").map(run => run.length)).toEqual([1, 1, 1, 4]);
});

test("the revised quarter uses all three monthly rates, including revised September", () => {
  expect(series[benchmark].at(-1)).toEqual({ quarter: "2026 Q3", adoption: 25.4642, hires: 3.6667, layoffs: 1.2 });
  for (const sector of [snapshot.sectors.information, snapshot.sectors.professional]) {
    const months = sector.observations.filter(o => ["2026-07", "2026-08", "2026-09"].includes(o.period));
    expect(months).toHaveLength(3);
    for (const m of ["hires", "layoffs"] as const) {
      expect(series[sector.name].at(-1)?.[m]).toBeCloseTo(months.reduce((s, o) => s + o[m], 0) / 3, 4);
    }
  }
});

test("the download identifies both industry definitions, partial periods and revised rates", async () => {
  const csv = (await GET().text()).trim().split("\r\n");
  expect(csv).toHaveLength(188);
  expect(csv.filter(row => row.endsWith(source.revision))).toHaveLength(16);
  expect(csv.filter(row => row.includes("Nov 3–Dec 31 only"))).toHaveLength(16);
  expect(csv.join("\n")).toContain('"Professional and business services","Professional, scientific, and technical services"');
});
