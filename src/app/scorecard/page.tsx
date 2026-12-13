import { pageMetadata } from "@/lib/share-pages";
import ScorecardSearch from "@/components/scorecard/ScorecardSearch";
import { getScorecardSlugs, getScorecard } from "@/lib/assessment/scorecard";

export const metadata = pageMetadata("/scorecard");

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
