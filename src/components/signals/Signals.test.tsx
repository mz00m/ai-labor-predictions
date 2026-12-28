import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getLastFetchDate, getMonthlyDownloads, getSignalMetrics, getSignalTaxonomy } from "@/lib/signal-data-loader";
import SignalHero from "./SignalHero";
import MethodologyNote from "./MethodologyNote";

describe("Signals snapshots", () => {
  const metrics = getSignalMetrics();
  const downloads = getMonthlyDownloads();

  it("reports both tool groups for the complete download cohort", () => {
    const tools = getSignalTaxonomy().packages;
    const names = tools.map((tool) => tool.name).sort();
    expect(downloads.packages.map((pkg) => pkg.package).sort()).toEqual(names);
    expect(metrics.packages.map((pkg) => pkg.package).sort()).toEqual(names);
    const industry = tools.filter((tool) => tool.tier === "tier2").length;
    const html = renderToStaticMarkup(<SignalHero metrics={metrics} dataFetchedAt={getLastFetchDate()} />);
    expect(html).toContain(`downloads of ${names.length} tools`);
    expect(html).toContain(`${industry} industry tools and ${names.length - industry} general AI tools`);
  });

  it("dates the package snapshot independently of other feeds and the build", () => {
    expect(getLastFetchDate()).toBe(downloads.fetchedAt);
    const html = renderToStaticMarkup(<SignalHero metrics={metrics} dataFetchedAt="2025-02-01T00:01:00Z" />);
    expect(html).toContain("Package download snapshot from Feb 1, 2025");
    const note = renderToStaticMarkup(<MethodologyNote />);
    expect(note).toContain("We check weekly");
    expect(note).not.toMatch(/updates are paused|last updated/i);
  });
});
