import { describe, expect, it } from "vitest";
import { viewFor } from "@/components/map/regionalMetrics";
import { generateMetadata, mapPreview } from "./metadata";

describe("regional social previews", () => {
  it("defaults the map and Open Graph card to states and D.C.", async () => {
    const metadata = await generateMetadata({ searchParams: Promise.resolve({}) });
    expect(viewFor(null)).toBe("country");
    expect(mapPreview({}).scope).toBe("States and D.C.");
    expect(metadata.title).toContain("States and D.C.");
    const params = "view=country&metric=atRiskShare&scale=quantile";
    expect(metadata.openGraph?.url).toBe(`https://jobsdata.ai/map?${params}`);
    expect(metadata.openGraph?.images).toMatchObject([{ url: `/map/og?${params}` }]);
  });

  it("only infers legacy counties when view is absent and the ID is five digits", () => {
    expect(viewFor(null, "06037")).toBe("county");
    expect(viewFor(undefined, "42")).toBe("country");
    expect(viewFor(null, "4200x")).toBe("country");
    expect(viewFor("", "42003")).toBe("country");
    expect(viewFor("invalid", "42003")).toBe("country");
    expect(viewFor("country", "42003")).toBe("country");
    const card = mapPreview({ id: "42003" });
    expect(card.areas[0].name).toBe("Allegheny County, Pennsylvania");
    expect(card.params.get("view")).toBe("county");
  });

  it("shows county residents and preserves the metric, scale and both counties", async () => {
    const query = { view: "county", metric: "atRiskShare", scale: "absolute", id: "48453", peer: "06037" };
    const metadata = await generateMetadata({ searchParams: Promise.resolve(query) });
    expect(metadata.description).toContain("Travis County, Texas");
    expect(metadata.description).toContain("Los Angeles County, California");
    expect(metadata.description).toContain("employed residents");
    expect(metadata.description).toContain("2020–2024");
    const params = new URLSearchParams(query);
    expect(metadata.openGraph?.url).toBe(`https://jobsdata.ai/map?${params}`);
    expect(metadata.twitter?.images).toMatchObject([{
      url: `/map/og?${params}`,
      alt: expect.stringContaining("Travis County, Texas"),
    }]);
  });

  it("reports per-capita ranks and Signals quarter without employment claims", () => {
    const card = mapPreview({ view: "country", id: "11", peer: "36", metric: "chatgptUse" });
    expect(card.areas.map(a => a.value)).toEqual(["#1", "#2"]);
    expect(card.source).toContain("Q3 2026");
    expect(card.detail).toContain("per resident");
  });

  it("distinguishes employment-weighted task importance from jobs", () => {
    const card = mapPreview({ view: "country", id: "11", metric: "pctHigh" });
    expect(card.detail).toContain("task importance");
    expect(card.areas[0].value).toBe("33.3%");
    expect(card.source).toContain("May 2025");
  });

  it("uses a score for metro risk and drops a duplicate peer", () => {
    const card = mapPreview({ view: "metro", id: "12420", peer: "12420", metric: "netRisk" });
    expect(card.areas).toHaveLength(1);
    expect(card.areas[0].value).toMatch(/\/100$/);
    expect(card.params.has("peer")).toBe(false);
    expect(card.detail).toContain("covered jobs");
  });

  it("avoids fabricated numbers or arbitrary labels for invalid selections", () => {
    const card = mapPreview({ view: "bogus", metric: "chatgptUse", id: "bad", peer: "48453" });
    expect(card.areas).toEqual([]);
    expect(card.params.toString()).toBe("view=country&metric=chatgptUse&scale=quantile");
  });
});

describe("local employment layers", () => {
  it("keeps the rate, period and source consistent across all new layers", () => {
    for (const [metric, value, source] of [
      ["jobGain", "2.97%", "Census QWI · Q3 2025"],
      ["hiring", "13.75", "Census QWI · Q3 2025"],
      ["newFirms", "6.58%", "Census BDS · March 2023"],
    ]) {
      const result = mapPreview({ id: "42003", metric });
      expect(result.areas[0].value).toBe(value);
      expect(result.source).toBe(source);
      expect(result.params.get("metric")).toBe(metric);
      expect(mapPreview({ id: "42003", metric, view: "metro" }).params.get("metric")).toBe("atRiskShare");
    }
  });
  it("uses the same quarter, metric and displayed precision for county and state links", () => {
    const county = mapPreview({ id: "42003", peer: "42101", metric: "jobLoss", scale: "absolute" });
    expect(county.source).toBe("Census QWI · Q3 2025");
    expect(county.areas[0].value).toBe("4.04%");
    expect(county.areas[1].name).toContain("Philadelphia");
    expect(county.detail).toContain("All causes");
    expect(county.params.get("scale")).toBe("quantile");
    const state = mapPreview({ id: "42", metric: "jobLoss", scale: "stretched" });
    expect(state.areas[0].value).toBe("4.18%");
    expect(state.params.get("scale")).toBe("stretched");
  });
  it("keeps missing places distinct from zero and never treats a CBSA as a county", () => {
    expect(mapPreview({ id: "26", metric: "jobLoss" }).areas[0].value).toBe("No data");
    expect(mapPreview({ id: "02", metric: "jobLoss" }).areas[0].value).toBe("No data");
    const unsupported = mapPreview({ view: "metro", id: "12420", metric: "jobLoss" });
    expect(unsupported.params.get("metric")).toBe("atRiskShare");
    expect(unsupported.source).toContain("BLS OEWS");
  });
});
