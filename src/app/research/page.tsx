import type { Metadata } from "next";
import ResearchPage, { type SourceEntry } from "@/components/research/ResearchPage";
import registry from "@/data/confirmed-sources.json";
import { getAllPredictions } from "@/lib/data-loader";
import { isPublicCatalogEntry, normalizeDate } from "@/lib/research-catalog";
import type { EvidenceTier } from "@/lib/types";
import { SOURCE_COUNT } from "@/lib/constants";

const description = `Search ${SOURCE_COUNT} research entries on AI and jobs. Follow a finding to its original source, compare studies and download citations.`;

export const metadata: Metadata = {
  title: "Research library",
  description,
  alternates: { canonical: "/research" },
  openGraph: { title: "Research library", description, type: "website", siteName: "jobsdata.ai" },
};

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
