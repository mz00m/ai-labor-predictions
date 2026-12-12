import { getWeeklyEditorial } from "@/lib/weekly-editorial";

export default function WeeklyEditorialNote({ edition }: { edition: string }) {
  const note = getWeeklyEditorial(edition);
  if (!note) return null;

  return (
    <aside
      aria-label="This week’s findings"
      className="my-3 grid gap-1.5 border-l-2 border-[var(--publication-rule)] pl-3 text-sm leading-relaxed text-[var(--foreground)] sm:pl-4"
    >
      {[note.unchanged, note.changed].map((point) => (
        <p key={point.sourceUrl}>
          {point.text}{" "}
          <a href={point.sourceUrl} className="whitespace-nowrap text-[var(--accent-text)] underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            <time dateTime={point.released}>{point.sourceLabel}</time>
          </a>
        </p>
      ))}
    </aside>
  );
}
