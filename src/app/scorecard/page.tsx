import type { Metadata } from "next";
import ScorecardSearch from "@/components/scorecard/ScorecardSearch";
import { getScorecardSlugs, getOccupationBySlug } from "@/lib/assessment/scorecard";

export const metadata: Metadata = {
  title: "Which parts of your job could AI change? | jobsdata.ai",
  description:
    "Find your job to see the tasks AI could change and tools you can try.",
  openGraph: {
    title: "Which parts of your job could AI change? | jobsdata.ai",
    description:
      "Find your job to see the tasks AI could change and tools you can try.",
    type: "website",
    siteName: "jobsdata.ai",
    url: "https://jobsdata.ai/scorecard",
  },
  twitter: {
    card: "summary_large_image",
    title: "Which parts of your job could AI change? | jobsdata.ai",
    description:
      "Find your job to see the tasks AI could change and tools you can try.",
  },
  alternates: {
    canonical: "/scorecard",
  },
};

// Build lightweight index at build time (not shipped as full JSON to client)
function getOccupationIndex() {
  const slugs = getScorecardSlugs();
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
