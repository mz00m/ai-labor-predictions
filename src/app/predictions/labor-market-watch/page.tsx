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
  description: "Compare U.S. hiring, layoffs, and openings across industries. Explore firm AI use alongside quarterly labor rates and download the underlying series.",
  alternates: { canonical: path },
};

export default function LaborMarketWatch() {
  return <article className={styles.page}>
    <header className={styles.header}>
      <Link href="/predictions">← Research charts</Link>
      <h1 className="publication-title">Hiring vs. layoffs</h1>
      <p className="publication-deck">Employers can shrink their workforce by hiring less without laying more people off. These charts help tell the two apart.</p>
      <div className={styles.edition}>
        <span>Hiring and layoffs through <time dateTime={snapshot.latestPeriod}>{date(snapshot.latestPeriod, true)}</time></span>
        <a href={snapshot.source}>BLS release · <time dateTime={snapshot.publishedOn}>{date(snapshot.publishedOn)}</time> ↗</a>
        <a href="#industry-ai">AI use by industry ↓</a>
        <a href="#hiring-trials">Hiring trials ↓</a>
        <a href="#job-finding">Job finding ↓</a>
      </div>
    </header>
    <WatchChart sectors={snapshot.sectors} />
    <IndustryAI />
    <HiringTrials />
    <JobFinding />
    <section className={styles.notes} aria-labelledby="interpret-watch">
      <h2 id="interpret-watch">What would change our read?</h2>
      <p>A sustained drop in hiring without rising layoffs would point to weaker hiring, not a wave of firings. If both move against workers, the picture is different. The U.S. line helps tell an industry shift from a broader slowdown.</p>
      <p>These industries include more than white-collar jobs. BLS counts hires and layoffs or discharges; it does not identify a worker’s occupation, career stage, or whether AI caused the change. Openings count actively recruited positions and use a different denominator: employment plus openings.</p>
      <p><a href="https://www.nber.org/papers/w35697">Online ads are not all openings.</a> An NBER study found smaller employers post less often online, which can make the market look more concentrated than it is.</p>
      <p><a href="https://silviabarbareschi.com/Barbareschi_JMP.pdf#page=33">Who gets hired can change even when hiring doesn’t.</a> On one Italian hospitality platform, giving AI more control over shortlisting narrowed the hiring gap by applicants’ perceived background. The study found no clear change in how often postings led to a hire.</p>
      <p>For the age and AI-exposure breakdown, see <Link href="/predictions/early-career-employment-decline">the early-career evidence</Link>.</p>
    </section>
    <footer className={styles.downloads}>
      <a href={endpoint + "?format=csv"}>Monthly BLS CSV</a>
      <a href={endpoint}>View JSON</a>
      <a href="https://www.bls.gov/jlt/jltfaq.htm">BLS definitions ↗</a>
      {snapshot.nextScheduledRelease && <span>BLS scheduled next release: <time dateTime={snapshot.nextScheduledRelease}>{date(snapshot.nextScheduledRelease)}</time>.</span>}
    </footer>
  </article>;
}
