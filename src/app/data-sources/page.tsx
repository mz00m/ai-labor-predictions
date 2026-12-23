import Link from "next/link";
import { pageMetadata } from "@/lib/share-pages";
import IndividualWorkSignals from "@/components/signals/IndividualWorkSignals";
import { recurringEvidence, intervals } from "@/lib/recurring-evidence";
import Directory from "./Directory";
import recurring from "@/data/recurring-sources.json";

export const revalidate = 3600;
export const metadata = pageMetadata("/data-sources");

export default function DataSourcesPage() {
  const feeds = recurringEvidence();
  return (
    <div className="space-y-7">
      <header>
        <h1 className="publication-title">Data sources and update dates</h1>
        <p className="publication-deck">Explore the {feeds.length} sources we follow regularly. Check who each source counts and how often we look for updates.</p>
        <nav aria-label="More about the evidence" className="mt-3 flex flex-wrap gap-x-6 text-md font-medium text-[var(--accent-text)] underline underline-offset-4 [&>a]:py-3">
          <Link href="/research">Full research library</Link>
          <Link href="/methodology#evidence-tiers">Source types</Link>
          <a href="#update-guide">How to read the dates</a>
          <a href="#openai-individual-signals">ChatGPT activity</a>
        </nav>
      </header>
      <Directory feeds={feeds} intervals={intervals} />
      <section className="border-t border-slate-300 pt-5 space-y-3">
        <h2 className="font-serif text-heading font-bold">Upcoming data and research to watch</h2>
        {recurring.watchlist.map(item => <div key={item.id} className="max-w-3xl text-sm leading-relaxed">
          <a href={item.url} className="font-semibold text-[var(--accent-text)] underline underline-offset-4">{item.name}</a>
          <p>{item.nextExpected} · {item.status}</p>
          <p className="text-[var(--muted)]">{item.whyItMatters}</p>
        </div>)}
      </section>
      <section id="update-guide" className="border-t border-slate-300 pt-5 text-md leading-relaxed text-slate-700">
        <h2 className="font-serif text-heading font-bold">How to read the dates</h2>
        <p className="mt-2 max-w-3xl">A release date tells you when the publisher issued a report. The numbers often cover an earlier period. For changing files and datasets, we show the date on file and the period covered when available. “Older data” means the date on file falls outside the usual review window below. A recent check can confirm there is nothing newer to add. “Review due” means the check itself is overdue.</p>
        <details className="mt-1"><summary className="py-3 font-semibold cursor-pointer text-[var(--accent-text)]">When does a review come due?</summary>
          <p className="max-w-3xl">We count from the later of the date on file and the last recorded check. A reminder tells us to look again. The publisher may have nothing new. Some sources update irregularly.</p>
          <ul className="mt-2">{Object.entries(intervals).filter(([key]) => feeds.some(s => s.cadence === key)).map(([key, [label, days]]) => <li key={key}>{label} · review after {days} days</li>)}</ul>
        </details>
      </section>
      <IndividualWorkSignals />
    </div>
  );
}
