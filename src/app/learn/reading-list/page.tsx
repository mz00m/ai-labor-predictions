import { pageMetadata } from "@/lib/share-pages";
import Link from "next/link";
import registry from "@/data/confirmed-sources.json";
import { isPublicCatalogEntry } from "@/lib/research-catalog";
import readingListData from "@/data/reading-list.json";
import RecentSources from "@/components/RecentSources";
import WeeklyEditorialNote from "@/components/WeeklyEditorialNote";
import { readingArchiveWeek, featuredWeeks, curatedPicks } from "@/lib/weekly-editorial";
import { getRecentSources } from "@/lib/sources";
import { getTierConfig } from "@/lib/evidence-tiers";
import type { EvidenceTier } from "@/lib/types";

interface Article {
  title: string;
  author: string;
  publisher: string;
  date: string;
  url: string;
  takeaway: string;
  format?: string;
  companion?: { label: string; url: string; text: string };
  tier: number;
}

const TIER_BG_COLORS: Record<number, string> = {
  1: "bg-indigo-100 text-indigo-800",
  2: "bg-teal-100 text-teal-800",
  3: "bg-amber-100 text-amber-800",
  4: "bg-gray-100 text-gray-700",
};

function groupByWeek(articles: Article[]): Map<string, Article[]> {
  const map = new Map<string, Article[]>();
  for (const a of articles) {
    const week = readingArchiveWeek(a.date);
    if (!map.has(week)) map.set(week, []);
    map.get(week)!.push(a);
  }
  return map;
}

function formatWeekLabel(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00Z");
  return `Week of ${d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}`;
}

export const metadata = pageMetadata("/learn/reading-list");

export default function ReadingListPage() {
  const articles = readingListData.articles as Article[];
  const grouped = groupByWeek(articles);
  const weeks = Array.from(grouped.keys()).sort((a, b) => b.localeCompare(a));
  const recentSources = getRecentSources(20);
  // More than one release can share a URL. Link to a single record only when unambiguous.
  const byUrl = new Map<string, string | null>();
  for (const entry of Object.values(registry.sources).filter(isPublicCatalogEntry)) {
    byUrl.set(entry.url, byUrl.has(entry.url) ? null : entry.id);
  }
  const monthStarts = weeks.filter((week, i) => !i || weeks[i - 1].slice(0, 7) !== week.slice(0, 7));

  return (
    <div>
      <header className="mb-8" id="reading-list">
        <h1 className="publication-title">
          Reading list
        </h1>
        <p className="publication-deck">
          Weekly picks on AI and jobs, grouped by publication week.
          {" "}<Link className="text-accent-text underline underline-offset-4" href="/research">Search all research</Link>
        </p>
        <nav aria-label="Reading list archive" className="mt-4 flex flex-wrap gap-x-4">
          {monthStarts.map(week => (
            <a key={week} className="py-2.5 text-md font-semibold text-accent-text underline underline-offset-4" href={`#week-${week}`}>
              {new Date(week + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })}
            </a>
          ))}
        </nav>
      </header>

      <section id="weekly-top-reads" aria-labelledby="weekly-top-reads-title" className="mb-8 space-y-2 scroll-mt-24 border-b border-divider pb-5">
        <h2 id="weekly-top-reads-title" className="text-heading-sm font-bold text-[var(--heading)]">Weekly top reads</h2>
        {featuredWeeks.map((week, index) => (
          <details key={week} open={index === 0} className="py-1">
            <summary className="cursor-pointer font-semibold">{formatWeekLabel(week)}</summary>
            <ol className="mt-2 space-y-4 ml-5 list-decimal">
              {curatedPicks(week).map(pick => (
                <li key={pick.url}>
                  <a className="font-semibold text-accent-text underline underline-offset-4" href={pick.url}>{pick.title}</a>
                  <p className="mt-1 text-sm text-[var(--muted)]">{pick.author} · <time dateTime={pick.date}>{new Date(pick.date + "T12:00:00Z").toLocaleDateString("en-US", {month:"short", day:"numeric", timeZone:"UTC"})}</time></p>
                  <p className="mt-1 max-w-[70ch] text-base leading-relaxed">{pick.summary}</p>
                </li>
              ))}
            </ol>
          </details>
        ))}
      </section>

      <div className="flex gap-8">
        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-10">
          {weeks.map((week) => {
            const weekArticles = [...grouped.get(week)!].sort((a, b) =>
              b.date.localeCompare(a.date)
            );
            return (
              <section key={week} id={`week-${week}`} className="scroll-mt-24 [overflow-wrap:anywhere]">
                <h2 className="border-b border-divider pb-2 text-heading-sm font-bold text-[var(--heading)] mb-4">
                  {formatWeekLabel(week)}
                </h2>
                <WeeklyEditorialNote edition={week} />
                <div className="space-y-3">
                  {weekArticles.map((a) => (
                    <article
                      key={a.url}
                      className="reading-card rounded-lg border border-card bg-black/[0.01] dark:bg-white/[0.02] hover:border-black/[0.12] hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                    >
                      <a
                        href={a.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block px-4 pt-4 sm:px-5 sm:pt-5"
                      >
                        <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span
                            className={`text-sm font-semibold px-1.5 py-0.5 rounded ${TIER_BG_COLORS[a.tier] ?? TIER_BG_COLORS[4]}`}
                          >
                            {a.format ?? getTierConfig(a.tier as EvidenceTier).shortLabel}
                          </span>
                          <span className="text-base text-[var(--muted)]">
                            {a.publisher}
                          </span>
                          <span className="text-base text-[var(--muted)]">
                            {new Date(a.date + "T00:00:00").toLocaleDateString(
                              "en-US",
                              { month: "short", day: "numeric", year: "numeric" }
                            )}
                          </span>
                        </div>
                        <h3 className="text-2xl font-bold text-[var(--foreground)] leading-snug group-hover:text-[var(--accent)] transition-colors">
                          {a.title}
                        </h3>
                        <p className="text-base text-[var(--muted)] mt-0.5">
                          {a.author}
                        </p>
                      </a>
                      <div className="mx-4 mb-4 mt-3 max-w-[70ch] text-lg leading-relaxed sm:mx-5">
                        {a.takeaway.length <= 620 ? <p>{a.takeaway}</p> : (
                          <details>
                            <summary className="cursor-pointer py-2 font-semibold text-accent-text">Read the summary<span className="sr-only"> of {a.title}</span></summary>
                            <p>{a.takeaway}</p>
                          </details>
                        )}
                        {byUrl.get(a.url) && (
                          <Link className="mt-1 inline-block pt-2 text-base font-semibold text-accent-text underline underline-offset-4"
                            href={`/research#source-${byUrl.get(a.url)}`}>View the library entry and citation</Link>
                        )}
                      </div>
                      {a.companion && (
                        <div className="mx-4 sm:mx-5 border-t border-card pt-3 pb-4 sm:pb-5 text-md leading-relaxed">
                          <a
                            href={a.companion.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[var(--accent-text)] underline underline-offset-2"
                          >
                            {a.companion.label}
                          </a>
                          <p className="mt-1 text-[var(--foreground)] opacity-80">{a.companion.text}</p>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Sidebar: Recently Added Sources */}
        <aside className="hidden lg:block w-72 shrink-0 sticky top-24 self-start">
          <RecentSources sources={recentSources} />
        </aside>
      </div>
    </div>
  );
}
