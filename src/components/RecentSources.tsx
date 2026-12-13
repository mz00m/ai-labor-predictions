import Link from "next/link";
import type { SourceWithContext } from "@/lib/sources";
import { format, parseISO } from "date-fns";

export default function RecentSources({ sources }: { sources: SourceWithContext[] }) {
  return (
    <section aria-labelledby="recent-heading" className="border-y border-divider py-4">
      <h2 id="recent-heading" className="mb-1 text-lg font-bold text-[var(--heading)]">
        Recent chart sources
      </h2>
      <div className="max-h-[55vh] overflow-y-auto pr-3" role="region" tabIndex={0} aria-labelledby="recent-heading">
        {sources.map((source) => {
          const date = source.dateAdded ?? source.datePublished;
          return (
            <div key={source.id} className="border-b border-divider py-3 last:border-0 [overflow-wrap:anywhere]">
              <p className="text-base text-[var(--muted)]">
                {source.dateAdded ? "Added" : "Published"}{" "}
                <time dateTime={date}>{format(parseISO(date), date.length === 4 ? "yyyy" : date.length === 7 ? "MMM yyyy" : "MMM d, yyyy")}</time>
              </p>
              <Link href={`/research#source-${source.id}`} className="mt-1 block text-md font-semibold leading-snug hover:underline">
                {source.title}
              </Link>
              <p className="mt-1 text-base text-[var(--muted)]">{source.publisher}</p>
            </div>
          );
        })}
      </div>
      <Link href="/research" className="inline-block pt-3 text-md font-semibold text-accent-text underline underline-offset-4">Search the library</Link>
    </section>
  );
}
