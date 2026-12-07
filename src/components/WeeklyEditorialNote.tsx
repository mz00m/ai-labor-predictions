import { getWeeklyEditorial } from "@/lib/weekly-editorial";

export default function WeeklyEditorialNote({ edition }: { edition: string }) {
  const note = getWeeklyEditorial(edition);
  if (!note) return null;

  return (
    <aside
      aria-label="Weekly research judgment"
      className="my-3 grid gap-1.5 border-l-2 border-[var(--publication-rule)] pl-3 text-sm leading-relaxed text-[var(--foreground)] sm:pl-4"
    >
      {([
        ["What changed our view", note.changed],
        ["What didn’t", note.unchanged],
      ] as const).map(([label, point]) => (
        <p key={label}>
          <strong className="font-semibold text-[var(--heading)]">{label}:</strong>{" "}
          {point.text}{" "}
          <a href={point.sourceUrl} className="text-[var(--accent-text)] underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" aria-label={`${point.sourceLabel}: source for ${label.toLowerCase()}`}>
            <time dateTime={point.released}>{point.sourceLabel}</time>
          </a>
        </p>
      ))}
    </aside>
  );
}
