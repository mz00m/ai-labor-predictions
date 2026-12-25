import { hiringFact } from "@/lib/jobs-and-hiring";
import { pageMetadata } from "@/lib/share-pages";
import Link from "next/link";
import snapshot from "@/data/labor-market-watch.json";
import WatchChart from "./WatchChart";
import IndustryAI from "./IndustryAI";
import HiringTrials from "./HiringTrials";
import JobFinding from "./JobFinding";
import styles from "./watch.module.css";

const endpoint = "/api/v1/labor-market-watch";
const date = (day: string, monthOnly = false) => new Intl.DateTimeFormat("en-US", {
  month: "long", day: monthOnly ? undefined : "numeric", year: "numeric", timeZone: "UTC",
}).format(new Date((monthOnly ? day + "-01" : day) + "T12:00:00Z"));

export const metadata = pageMetadata("/predictions/labor-market-watch");

export default function LaborMarketWatch() {
  return <article className={styles.page}>
    <header className={styles.header}>
      <Link href="/predictions">← Research charts</Link>
      <h1 className="publication-title">Hiring vs. layoffs</h1>
      <p className="publication-deck">U.S. employers made {hiringFact.value} hires in {hiringFact.period}, including replacements.</p>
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
        <p>The Bureau of Labor Statistics counts hires and layoffs by industry. It doesn’t record whether AI played a role.</p>
        <p><a href="https://www.bls.gov/news.release/work.t03.htm">BLS’s annual work-experience survey</a> finds 8.0% of U.S. people ages 16+ who worked or looked for work during 2025 experienced some unemployment, down 0.3 percentage points. Among the 11.3 million who both worked and experienced unemployment, 22.6% spent a cumulative 27 weeks or more looking for work. Neither is a monthly unemployment rate or evidence of an AI effect.</p>
        <p>In <a href="https://www.linkedin.com/pulse/tech-layoffs-still-running-high-gad-levanon-ro3ec">Gad Levanon’s December 22 analysis</a> of Challenger, technology employers’ rolling 12-month announced job cuts rank in the 95th percentile of their own history since 2002, while overall announced cuts are near their median. This is a historical rank, not a layoff rate; the data do not isolate AI.</p>
        <p>In the <a href="https://stats.mom.gov.sg/publications/report-labour-market-third-quarter-2026/">Singapore Q3 survey</a>, 23.5% of AI-adopting firms reported job redesign, 17.5% new AI-related roles and 16.1% reduced headcount. The same firms can report multiple changes; these are not net job counts.</p>
        <p><a href="https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/articles/newinsightsonlabourmarketdynamicsfromuklinkedemployeremployeedataleed/2026">UK linked-payroll data</a> show hire and separation rates of 3.3% and 3.5% in February 2026, respectively down 0.8 and 0.6 points from 2018. This is job turnover, not an AI effect estimate.</p>
        <p><a href="https://econvitals.org/posts/2026-12-10-ai-and-jobs-so-far/">Jason Furman’s industry analysis</a> found nine computer and software industries were about 10% below adjusted pre-pandemic employment trends in August–October 2026, but employment was about 5% below its December 2022 peak. The trend gap is not an estimate of AI-caused losses.</p>
        <p><a href="https://www.nber.org/papers/w35697">Smaller employers advertise online less often.</a> Job ads alone can make big companies look like a larger share of the market.</p>
        <p>AI can also change <a href="https://silviabarbareschi.com/Barbareschi_JMP.pdf#page=33">who gets hired</a>. On an Italian hospitality platform, using AI to shortlist candidates narrowed the hiring gap by perceived background. The overall hiring rate barely changed.</p>
        <p>In <a href="https://www.urpp-equality.uzh.ch/dam/jcr%3Ac3eb31e1-95cf-40d9-91d2-8b696fcb51a9/105_DEKMS-Unemployment.pdf#page=3">Switzerland</a>, registered unemployment rose faster in jobs more exposed to AI from November 2022 to October 2026. Researchers attribute 64% of that relative increase to more separations and 36% to fewer exits from unemployment. This is a working paper, not a U.S. estimate.</p>
        <p><a href="https://www.bullhorn.com/insights/ai-job-impact/">ASA and Bullhorn’s November staffing data</a> show a 36% average placement share for the highest AI-exposure jobs, down from 38% a year earlier. These are averages across qualifying staffing customers, not a national count of hires.</p>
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
