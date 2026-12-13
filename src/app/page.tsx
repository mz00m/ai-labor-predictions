import LinkArrow from "@/components/LinkArrow";
import Link from "next/link";
import SearchCombobox from "@/components/SearchCombobox";
import { hiringContext, hiringPaper, octoberDecline, payroll, payrollLimit } from "@/lib/early-career-evidence";
import { latestReport, weeklyDate } from "@/lib/weekly-report";
import researchCatalog from "@/data/confirmed-sources.json";
import NewsTicker from "@/components/NewsTicker";
import FeaturedReads, { featuredReadsWeek } from "@/components/FeaturedReads";
import FunnelStrip from "@/components/FunnelStrip";
import { HeadlineWord, HeroMotion } from "./HeroMotion";
import HeroPixels from "./HeroPixels";
import ResearchFreshness from "./ResearchFreshness";
import styles from "./HomeEditorial.module.css";

export const metadata = {
  alternates: { canonical: "/" },
  title: "What’s AI doing to work?",
  description: "Look up a job or county, check wages and hiring, and compare the studies behind reports about AI and work.",
};

const reportSource = researchCatalog.sources[payroll.source.id];

const desks = [
  { title: "Your county", href: "/map", description: "Which local jobs could AI change most?" },
  { title: "Your industry", href: "/signals", description: "Where are employers adding jobs?" },
  { title: "Your job", href: "/jobs", description: "What could you earn? Which skills will you need?" },
];

const topics = [
  { key: "jobs", title: "Job losses", href: "/predictions#displacement" },
  { key: "wages", title: "Wages", href: "/predictions#wages" },
  { key: "entry", title: "Young workers", href: "/predictions/early-career-employment-decline" },
  { key: "adoption", title: "Who uses AI", href: "/predictions#adoption" },
] as const;

function TopicArt({ topic }: { topic: (typeof topics)[number]["key"] }) {
  return (
    <svg className={styles.topicArt} aria-hidden="true" focusable="false" viewBox="0 0 92 60" fill="currentColor">
      {topic === "jobs" && (
        <>
          <path d="M6 31h20v20H6zM50 31h20v20H50z" opacity=".3" />
          <path d="M27 31h21v20H27z" fill="none" stroke="currentColor" strokeOpacity=".38" />
          <path d="M33 6h20v20H33z" />
        </>
      )}
      {topic === "wages" && (
        <>
          <path d="M6 19h53v9H6zM6 32h69v9H6z" opacity=".36" />
          <path d="M6 45h39v9H6z" />
        </>
      )}
      {topic === "entry" && (
        <>
          <path d="M6 42h22v10H6zM28 32h22v20H28z" opacity=".31" />
          <path d="M50 20h22v32H50z" />
        </>
      )}
      {topic === "adoption" && (
        <>
          <circle cx="25" cy="32" r="17" opacity=".31" />
          <circle cx="48" cy="32" r="17" opacity=".49" />
          <circle cx="69" cy="32" r="17" />
        </>
      )}
    </svg>
  );
}

const concepts = [
  ["Try the AI jobs forecast", "/work-in-2046"], ["Compare daily tasks", "/task-visualizer"],
  ["AI and productivity", "/productivity"], ["How prices affect demand", "/demand-elasticity"],
  ["Why gains take time", "/j-curve"], ["How technology changed work", "/history"], ["Tasks across the economy", "/task-visualizer/economy"],
];

export default function Home() {
  return (
    <div className={styles.edition}>
      <div className={styles.coverFrame}>
        <HeroMotion>
          <div className={styles.cover}>
            <header className={styles.lead}>
              <h1 aria-label="What’s AI doing to work?">What’s AI doing to <HeadlineWord /></h1>
              <div className={styles.lookup}>
                <SearchCombobox jobsOnly />
                <nav aria-label="Quick links" className={styles.shortcut}>
                  <Link href="/jobs">Browse jobs</Link>
                  <Link href="/map">Find my county</Link>
                  <Link href="/predictions">See the charts</Link>
                </nav>
              </div>
              <p className={styles.freshness}>
                Research library · <ResearchFreshness published={researchCatalog.lastUpdated} />
              </p>
            </header>
            <section className={styles.brief} aria-labelledby="young-worker-evidence">
              <div className={styles.briefEvidence}>
                <h2 id="young-worker-evidence">Fewer young workers in the most AI-exposed jobs</h2>
                <p>At the U.S. firms Stanford tracked, employment in those jobs fell <strong>{octoberDecline}%</strong> for ages 22–25 from October 2025 to October 2026.</p>
                <figure className={styles.payroll}>
                  <figcaption>Change from the same month a year earlier</figcaption>
                  <dl>
                    {payroll.values.map(([month, decline]) => (
                      <div key={month}>
                        <dt>{month}</dt>
                        <dd>
                          <span aria-hidden="true"><i style={{ width: decline / 5 * 100 + "%" }} /></span>
                          <b>−{decline.toFixed(1)}%</b>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </figure>
                <p className={styles.study}>Employment fell in every age group under 35. {payrollLimit}</p>
                <p className={styles.study}>
                  In <a href={hiringPaper}>Adversarial Hiring</a>, researchers found that some employers put more weight on experience and referrals as AI made résumés look alike.
                </p>
                <div className={styles.briefLinks}>
                  <a href={reportSource.url}>Stanford and ADP (PDF)</a>
                  <Link href={hiringContext}>What could explain it? <LinkArrow /></Link>
                </div>
              </div>
            </section>
          </div>
          <HeroPixels />
        </HeroMotion>
      </div>

      <section aria-label="Recent headlines" className={styles.ticker}>
        <NewsTicker />
      </section>

      <nav className={styles.updates} aria-label="New research">
        <Link href="/weekly">
          <span>Week ending {weeklyDate(latestReport.date, true)} <LinkArrow /></span>
          <b>{latestReport.headline}</b>
        </Link>
        <Link href="/companies">
          <span>Company reports <LinkArrow /></span>
          <b>Who’s using AI and who’s hiring?</b>
        </Link>
        <Link href="/track-record">
          <span>Forecasts <LinkArrow /></span>
          <b>How close were past predictions?</b>
        </Link>
      </nav>

      <section aria-labelledby="research-dashboard" className={styles.desk}>
        <div className={styles.heading}>
          <h2 id="research-dashboard">Charts by topic</h2>
          <Link href="/predictions" className={styles.textLink}>All charts <LinkArrow /></Link>
        </div>
        <nav aria-label="Research topics" className={styles.topicGrid}>
          {topics.map(({ key, title, href }) => (
            <Link key={key} href={href} className={styles.topicTile}>
              <TopicArt topic={key} />
              <span className={styles.topicLabel}>{title}</span>
              <LinkArrow className={styles.topicArrow} />
            </Link>
          ))}
        </nav>
      </section>

      <section aria-labelledby="research-brief" className={styles.desk}>
        <div className={styles.heading}>
          <h2 id="research-brief">Top reads</h2>
          <Link href="/learn/reading-list" className={styles.textLink}>Past weeks <LinkArrow /></Link>
        </div>
        <p className={styles.week}>Week of <time dateTime={featuredReadsWeek}>{new Date(featuredReadsWeek + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time></p>
        <FeaturedReads />
      </section>

      <section aria-labelledby="explore-ai-impact" className={styles.desk}>
        <div className={styles.heading}>
          <h2 id="explore-ai-impact">How could AI affect you?</h2>
        </div>
        <div className={styles.lenses}>
          {desks.map((d) => (
            <Link href={d.href} key={d.href} className={styles.lens}>
              <h3>{d.title} <small><LinkArrow /></small></h3>
              <p>{d.description}</p>
            </Link>
          ))}
        </div>
        <div className={styles.concepts}>
          {concepts.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
        </div>
      </section>

      <div className={styles.evidenceLinks}>
        <Link href="/data-sources">Check release dates <LinkArrow /></Link>
        <Link href="/methodology">How to read the numbers <LinkArrow /></Link>
        <Link href="/research">Search the research library <LinkArrow /></Link>
      </div>
      <details className={styles.sources} id="what-we-know">
        <summary>What else have researchers found? <span aria-hidden="true">↘</span></summary>
        <div className="pt-4"><FunnelStrip /></div>
      </details>
    </div>
  );
}
