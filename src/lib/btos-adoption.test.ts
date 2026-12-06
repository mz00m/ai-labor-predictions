import { expect, it } from "vitest";
import { comparableHistory, BTOS_SLUG } from "./btos-adoption";
import { getPredictionBySlug } from "./data-loader";

it("keeps the Census wording break out of the displayed trend without deleting the older archive", () => {
  const prediction = getPredictionBySlug(BTOS_SLUG)!;
  const display = comparableHistory(prediction);
  expect(prediction.history.some((p) => p.date < "2025-11-16")).toBe(true);
  expect(display[0].date).toBe("2025-11-16");
  expect(display.at(-1)).toMatchObject({date:"2026-11-15", value:24.6});
  expect(prediction.currentValue).toBe(24.6);
});
