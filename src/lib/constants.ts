import siteStats from "@/data/site-stats.json";

/** Generated from confirmed-sources.json by scripts/generate-site-stats.ts. */
export const SOURCE_COUNT = siteStats.sourceCount;
export const SOURCE_LIBRARY_COUNT = siteStats.sourceLibraryCount;
export const LINKED_SOURCE_COUNT = siteStats.linkedSourceCount;

/** Oldest verification date in the tool KB — the floor for tool pricing accuracy. */
export const TOOL_PRICING_VERIFIED_AS_OF = siteStats.toolPricingVerifiedAsOf;

/** Count all public research topics, including signals and observed surveys. */
export const SOURCE_COUNT_DISPLAY = String(SOURCE_COUNT);
export const CHART_COUNT = siteStats.chartCount;
