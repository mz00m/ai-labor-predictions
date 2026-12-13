import { pageMetadata } from "@/lib/share-pages";
import ResearchPage, { type SourceEntry } from "@/components/research/ResearchPage";
import registry from "@/data/confirmed-sources.json";
import { getAllPredictions } from "@/lib/data-loader";
import { isPublicCatalogEntry, normalizeDate } from "@/lib/research-catalog";
import type { EvidenceTier } from "@/lib/types";

export const metadata = pageMetadata("/research");

export default function ResearchRoute() {
  // Send only public fields and chart names to the browser, never the raw registry or prediction files.
  const chartTitles = Object.fromEntries(getAllPredictions().map(({ slug, title }) => [slug, title]));
  const entries: SourceEntry[] = Object.values(registry.sources)
    .filter(isPublicCatalogEntry)
    .map(s => ({
      id: s.id, title: s.title, publisher: s.publisher, url: s.url,
      datePublished: normalizeDate(s.datePublished) ?? "", evidenceTier: s.evidenceTier as EvidenceTier,
      excerpt: "excerpt" in s ? s.excerpt : "", accessNote: "accessNote" in s ? s.accessNote : undefined,
      usedIn: s.usedIn,
    })).sort((a, b) => b.datePublished.localeCompare(a.datePublished) || a.id.localeCompare(b.id, "en"));
  return <ResearchPage chartTitles={chartTitles} entries={entries} />;
}
