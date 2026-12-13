import { hiringFact } from "@/lib/jobs-and-hiring";
import type { Metadata } from "next";
import Link from "next/link";
import snapshot from "@/data/labor-market-watch.json";
import WatchChart from "./WatchChart";
import IndustryAI from "./IndustryAI";
import HiringTrials from "./HiringTrials";
import JobFinding from "./JobFinding";
import styles from "./watch.module.css";

const path = "/predictions/labor-market-watch";
const endpoint = "/api/v1/labor-market-watch";
const date = (day: string, monthOnly = false) => new Intl.DateTimeFormat("en-US", {
  month: "long", day: monthOnly ? undefined : "numeric", year: "numeric", timeZone: "UTC",
}).format(new Date((monthOnly ? day + "-01" : day) + "T12:00:00Z"));

export const metadata: Metadata = {
  title: "Hiring vs. Layoffs | JobsData.ai",
  description: "Compare hiring, layoffs and AI use across U.S. industries.",
  alternates: { canonical: path },
};

export default function LaborMarketWatch() {
  return <article className={styles.page}>
    <header className={styles.header}>
      <Link href="/predictions">← Research charts</Link>
      <h1 className="publication-title">Hiring vs. layoffs</h1>
      <p className="publication-deck">Employers made {hiringFact.value} U.S. hires in {hiringFact.period}. Some filled new jobs. Others replaced people who left.</p>
      <div className={styles.edition}>
        <span>Data through <time dateTime={snapshot.latestPeriod}>{date(snapshot.latestPeriod, true)}</time></span>
        <a href={snapshot.source}>BLS release · <time dateTime={snapshot.publishedOn}>{date(snapshot.publishedOn)}</time> ↗</a>
        <Link href="/growth#gains">Jobs gained and lost</Link>
        <Link href="/growth#firms">New firms</Link>
        <a href="#industry-ai">AI use by industry ↓</a>
        <a href="#hiring-trials">AI in hiring ↓</a>
        <a href="#job-finding">Finding work ↓</a>
      </div>
    </header>
    <WatchChart sectors={snapshot.sectors} />
    <IndustryAI />
    <HiringTrials />
    <JobFinding />
    <details className={styles.details}>
      <summary>What do these numbers miss?</summary>
      <div className={styles.notes}>
        <p>The Bureau of Labor Statistics counts hires and layoffs across each industry. It doesn’t record whether AI played a role.</p>
        <p><a href="https://www.nber.org/papers/w35697">Smaller employers advertise online less often.</a> Job ads alone can make big companies look like a larger share of the market.</p>
        <p>AI can also change <a href="https://silviabarbareschi.com/Barbareschi_JMP.pdf#page=33">who gets hired</a>. On an Italian hospitality platform, using AI to shortlist candidates narrowed the hiring gap by perceived background. The overall hiring rate barely changed.</p>
        <Link href="/predictions/early-career-employment-decline">See what changed for younger workers</Link>
      </div>
    </details>
    <footer className={styles.downloads}>
      <a href={endpoint + "?format=csv"}>Monthly BLS CSV</a>
      <a href={endpoint}>View JSON</a>
      <a href="https://www.bls.gov/jlt/jltfaq.htm">BLS definitions ↗</a>
      {snapshot.nextScheduledRelease && <span>Next BLS release <time dateTime={snapshot.nextScheduledRelease}>{date(snapshot.nextScheduledRelease)}</time>.</span>}
    </footer>
  </article>;
}
