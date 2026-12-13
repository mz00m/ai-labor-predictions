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
    const source = readingList.articles.find(({ url }) => url === pick.url);
    if (!source || seen.has(pick.url) || readingArchiveWeek(source.date) !== edition) return [];
    seen.add(pick.url);
    return [{ ...pick, date: source.date }];
  });
}
