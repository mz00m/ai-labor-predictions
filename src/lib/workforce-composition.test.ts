import { expect, it } from "vitest";
import { composition, summarizeComposition } from "./workforce-composition";

it("reconciles all 22 CPS groups to BLS 2025 Table 11 (thousands, age 16+)", () => {
  expect(composition).toHaveLength(22);
  const stats = summarizeComposition(composition);
  expect(stats.people).toBe(163493);
  expect(stats.womenPercent.toFixed(1)).toBe("47.1");
  expect(composition.find(row => row.id === "management")).toMatchObject({ cpsWorkers: 20876, womenPercent: 41.8 });
  for (const row of composition) expect(row.women + row.men).toBeCloseTo(row.cpsWorkers, 8);
});

it("uses each sex's own employment distribution and subtracts before rounding", () => {
  const stats = summarizeComposition([
    { ...composition[0], women: 90, men: 10, score: 80 },
    { ...composition[1], women: 10, men: 190, score: 30 },
  ]);
  expect(stats).toMatchObject({ womenScore: 75, menScore: 32.5, gap: 42.5 });
});
