import notes from "@/data/weekly-editorial-notes.json";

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

export function readingArchiveWeek(date: string): string {
  if (getWeeklyEditorial(date)) return date;
  const day = new Date(date + "T12:00:00Z");
  const offset = (day.getUTCDay() + 6) % 7;
  day.setUTCDate(day.getUTCDate() - offset);
  return day.toISOString().slice(0, 10);
}
