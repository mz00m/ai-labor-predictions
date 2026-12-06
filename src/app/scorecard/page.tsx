import type { Metadata } from "next";
import ScorecardSearch from "@/components/scorecard/ScorecardSearch";
import { getAllOccupationSlugs, getOccupationBySlug } from "@/lib/assessment/scorecard";

export const metadata: Metadata = {
  title: "AI Scorecard: Explore AI Exposure by Occupation | jobsdata.ai",
  description:
    "Explore AI task exposure, relevant tools, and practical next steps by occupation.",
  openGraph: {
    title: "AI Scorecard | jobsdata.ai",
    description:
      "Explore the overlap between AI and your occupation’s tasks. No signup required.",
    type: "website",
    siteName: "jobsdata.ai",
    url: "https://jobsdata.ai/scorecard",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Scorecard | jobsdata.ai",
    description:
      "Explore the overlap between AI and your occupation’s tasks. No signup required.",
  },
  alternates: {
    canonical: "/scorecard",
  },
};

// Build lightweight index at build time (not shipped as full JSON to client)
function getOccupationIndex() {
  const slugs = getAllOccupationSlugs();
  return slugs
    .map((slug) => {
      const occ = getOccupationBySlug(slug);
      if (!occ) return null;
      return {
        slug: occ.slug,
        title: occ.title,
        category: occ.category,
        exposure: occ.exposure,
      };
    })
    .filter(Boolean) as {
    slug: string;
    title: string;
    category: string;
    exposure: number;
  }[];
}

export default function ScorecardIndexPage() {
  const occupations = getOccupationIndex();

  return <ScorecardSearch occupations={occupations} />;
}
