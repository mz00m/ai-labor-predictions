import { describe, expect, it } from "vitest";
import confirmedSources from "@/data/confirmed-sources.json";
import { getAllPredictions } from "@/lib/data-loader";
import siteStats from "@/data/site-stats.json";
import { ALL_TOOLS } from "@/data/tools";

describe("generated site statistics", () => {
  it("uses the catalog that supplies prices to the Action Plan", () => {
    expect(siteStats.toolPricingVerifiedAsOf).toBe(ALL_TOOLS.map(t => t.lastVerified).sort()[0]);
  });

  it("matches the canonical source registry", () => {
    const sources = Object.values(
      (confirmedSources as { sources: Record<string, { _action?: string; usedIn?: string[] }> }).sources,
    );
    const active = sources.filter((source) => source._action !== "REMOVE");

    expect(siteStats.chartCount).toBe(getAllPredictions().length);
    expect(siteStats.sourceLibraryCount).toBe(sources.length);
    expect(siteStats.sourceCount).toBe(active.length);
    expect(siteStats.linkedSourceCount).toBe(
      active.filter((source) => (source.usedIn?.length ?? 0) > 0).length,
    );
  });
});
