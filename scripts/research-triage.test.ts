import { describe, expect, it } from "vitest";
import { reviewBatches, triage } from "./research-triage";

const paper = { title: "Example candidate", url: "https://example.org/paper?issue=1" };
const claim = {
  metric: "Employment", unit: "%", population: "Ages 22–29", geography: "US",
  period: "2026", baseline: "2019", design: "Household survey", change: 2,
};

describe("offline research review", () => {
  it("surfaces every overlap across batches without collapsing different editions", () => {
    const a = { ...paper, datePublished: "2026-01" };
    const b = { ...paper, title: "Example: Candidate!", datePublished: "2026-02",
      url: "https://www.example.org/paper/?utm_medium=feed&issue=1#page=2" };
    const c = { title: "Different paper", url: "https://example.org/paper?issue=2" };
    const { review } = reviewBatches([[a, c], [b]]);
    expect(review).toEqual([
      { batch: 1, row: 1, datePublished: "2026-01", matches: [{ batch: 2, row: 1, reasons: ["url", "title"] }] },
      { batch: 1, row: 2, datePublished: null, matches: [] },
      { batch: 2, row: 1, datePublished: "2026-02", matches: [{ batch: 1, row: 1, reasons: ["url", "title"] }] },
    ]);
  });

  it("cross-checks DOI and arXiv aliases against the existing catalog", () => {
    const { review } = reviewBatches([[
      { ...paper, url: "https://doi.org/10.3386/W33777" },
      { title: "Earlier draft", url: "https://arxiv.org/pdf/2603.29888v1.pdf" },
    ]]);
    expect(review[0].matches).toContainEqual(expect.objectContaining({
      catalogId: "humlum-vestergaard-denmark-2025", reasons: ["doi"],
    }));
    expect(review[1].matches).toContainEqual(expect.objectContaining({
      catalogId: "alibaba-genai-customer-service-2026", reasons: ["arxiv"],
    }));
  });

  it("only flags opposing signed changes with the same declared comparison", () => {
    const other = { title: "Second study", url: "https://example.org/b" };
    const incompatible = ["unit", "population", "period", "baseline", "metric", "geography", "design"]
      .map(key => ({ ...other, claim: { ...claim, change: -1, [key]: "another definition" } }));
    const rows = [{ ...paper, claim }, ...incompatible, { ...other, claim: { ...claim, change: 0 } }];
    expect(reviewBatches([rows]).oppositeSigns).toEqual([]);
    expect(reviewBatches([rows, [{ ...other, claim: { ...claim, change: -3 } }]]).oppositeSigns).toEqual([[
      { ref: { batch: 1, row: 1 }, change: 2 }, { ref: { batch: 2, row: 1 }, change: -3 },
    ]]);
  });

  it("rejects malformed inputs instead of treating missing values as observations", () => {
    expect(() => reviewBatches([{}])).toThrow("Batch 1");
    for (const bad of [null, { ...paper, url: "file:///tmp" }, { ...paper, datePublished: "2026-02-29" },
      { ...paper, claim: { ...claim, baseline: "" } }, { ...paper, claim: { ...claim, change: null } }]) {
      expect(() => reviewBatches([[paper], [bad]])).toThrow("batch 2, row 1");
    }
    expect(() => triage("2026-12-32", [])).toThrow("--as-of");
  });

  it("orders review gaps and uses a fixed reference day for source cadence", () => {
    const report = triage("2099-01-01", []);
    expect(report.reviewDue).toHaveLength(report.monitored);
    expect(report.monitored).toBeGreaterThan(0);
    const counts = report.charts.map(c => c.observedSourceCount);
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
  });
});
