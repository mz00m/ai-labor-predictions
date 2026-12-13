import type { Metadata } from "next";
import ScorecardSearch from "@/components/scorecard/ScorecardSearch";
import { getScorecardSlugs, getScorecard } from "@/lib/assessment/scorecard";

export const metadata: Metadata = {
  title: "Which parts of your job could AI change?",
  description:
    "Find your job to explore AI exposure and see whether we have tool examples for your work.",
  openGraph: {
    title: "Which parts of your job could AI change? | jobsdata.ai",
    description:
      "Find your job to explore AI exposure and see whether we have tool examples for your work.",
    type: "website",
    siteName: "jobsdata.ai",
    url: "https://jobsdata.ai/scorecard",
  },
  twitter: {
    card: "summary_large_image",
    title: "Which parts of your job could AI change? | jobsdata.ai",
    description:
      "Find your job to explore AI exposure and see whether we have tool examples for your work.",
  },
  alternates: {
    canonical: "/scorecard",
  },
};

// Build lightweight index at build time (not shipped as full JSON to client)
function getOccupationIndex() {
  return getScorecardSlugs().flatMap(slug => {
    const card = getScorecard(slug);
    if (!card) return [];
    const { title, category, score, tools } = card;
    const match = tools[0]?.match ?? null;
    return [{ slug, title, category, exposure: score, match }];
  });
}

export default function ScorecardIndexPage() {
  const occupations = getOccupationIndex();

  return <ScorecardSearch occupations={occupations} />;
}
