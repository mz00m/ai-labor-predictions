import featuredEditions from "@/data/featured-editions.json";
import notes from "@/data/weekly-editorial-notes.json";
import readingList from "@/data/reading-list.json";

interface EditorialPoint {
  text: string;
  sourceLabel: string;
  sourceUrl: string;
  released: string;
}

interface WeeklyEditorial {
  changed: EditorialPoint;
  unchanged: EditorialPoint;
}

const editorialNotes: Readonly<Record<string, WeeklyEditorial | undefined>> = notes;

// Editions are explicit rather than relative to the server's clock. An absent
// edition intentionally renders no note; never carry an old judgment forward.
export function getWeeklyEditorial(edition: string) {
  return editorialNotes[edition];
}

// The reading list switched from Monday to Sunday editions on Dec. 6, 2026.
// Use each source's publication date, even if it was discovered weeks later.
export function readingArchiveWeek(date: string): string {
  const day = new Date(date + "T12:00:00Z");
  const offset = date >= "2026-12-06" ? day.getUTCDay() : (day.getUTCDay() + 6) % 7;
  day.setUTCDate(day.getUTCDate() - offset);
  return day.toISOString().slice(0, 10);
}

export function picksForWeek<T extends { url: string }>(edition: string, picks: T[]) {
  const seen = new Set<string>();
  return picks.flatMap((pick) => {
    const source = readingList.articles.find(({ url, date }) => url === pick.url && readingArchiveWeek(date) === edition);
    if (!source || seen.has(pick.url)) return [];
    seen.add(pick.url);
    return [{ ...pick, date: source.date }];
  });
}


// Curated selection dates are distinct from publication dates. The publication
// archive remains unchanged; this ledger preserves the actual weekly selections.
export const featuredWeeks = Object.keys(featuredEditions).sort().reverse();
export const currentFeaturedWeek = featuredWeeks[0];
type FeaturedPick = { url: string; date: string; foundOn?: string; author: string; title: string; summary: string };
const curatedEditions: Readonly<Record<string, readonly FeaturedPick[] | undefined>> = featuredEditions;
export function curatedPicks(edition: string): FeaturedPick[] {
  const seen = new Set<string>();
  return (curatedEditions[edition] ?? []).filter(pick => {
    if (seen.has(pick.url) || !readingList.articles.some(a => a.url === pick.url && a.date === pick.date)) return false;
    seen.add(pick.url);
    return true;
  });
}
