import { expect, it } from "vitest";
import { comparableHistory, BTOS_SLUG } from "./btos-adoption";
import { getFreshness } from "./data-freshness";
import { getPredictionBySlug } from "./data-loader";

it("keeps the Census wording break out of the displayed trend without deleting the older archive", () => {
  const prediction = getPredictionBySlug(BTOS_SLUG)!;
  const display = comparableHistory(prediction);
  expect(prediction.history.some((p) => p.date < "2025-11-16")).toBe(true);
  expect(display[0].date).toBe("2025-11-16");
  expect(display.at(-1)).toMatchObject({date:"2026-11-29", value:24.7});
  expect(prediction.currentValue).toBe(24.7);
});

it("pairs biweekly reference periods with their own published standard errors", () => {
  const points = comparableHistory(getPredictionBySlug(BTOS_SLUG)!);
  const window = points.filter(p => p.date <= "2026-11-29");
  expect(window).toHaveLength(28);
  expect(window[0]).toMatchObject({ surveyCycle: "202524", referenceStart: "2025-11-03", value: 17.3, standardErrorPP: 0.18 });
  expect(window.at(-1)).toMatchObject({ surveyCycle: "202625", publishedOn: "2026-12-17", standardErrorPP: 0.35 });
  for (const [i, point] of window.entries()) {
    expect(Date.parse(point.date) - Date.parse(point.referenceStart!)).toBe(13 * 86400000);
    expect(point.publishedOn! > point.date).toBe(true);
    expect(point.standardErrorPP).toBeGreaterThan(0);
    if (i) expect(Date.parse(point.date) - Date.parse(window[i-1].date)).toBe(14 * 86400000);
  }
});

it("measures release age separately from the survey period", () => {
  const points = comparableHistory(getPredictionBySlug(BTOS_SLUG)!).filter(p => p.date <= "2026-11-15");
  expect(getFreshness(BTOS_SLUG, points, Date.parse("2026-12-16"))).toMatchObject({through: "2026-11-15", stale: false});
  expect(getFreshness(BTOS_SLUG, points, Date.parse("2027-01-02")).stale).toBe(true);
});
