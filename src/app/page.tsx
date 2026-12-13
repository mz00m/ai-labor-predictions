import LinkArrow from "@/components/LinkArrow";
import Link from "next/link";
import TaskExplorerLink from "@/components/TaskExplorerLink";
import researchCatalog from "@/data/confirmed-sources.json";
import NewsTicker from "@/components/NewsTicker";
import FeaturedReads, { featuredReadsWeek } from "@/components/FeaturedReads";
import FunnelStrip from "@/components/FunnelStrip";
import { HeadlineWord, HeroMotion } from "./HeroMotion";
import HeroPixels from "./HeroPixels";
import ResearchFreshness from "./ResearchFreshness";
import styles from "./HomeEditorial.module.css";

const desks = [
  { title: "Jobs where you live", href: "/map", description: "See the most common jobs in your county and which tasks AI could handle." },
  { title: "Industry payrolls and AI tools", href: "/signals", description: "Compare AI tool downloads with changes in jobs by industry." },
  { title: "Your job, task by task", href: "/scorecard", description: "Look up your job to see which tasks AI can help with and which need a person." },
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
  ["Try the AI jobs forecast", "/work-in-2046"],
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
              <p className={styles.deck}><strong>A key finding right now?</strong> Over the last year, employment fell for young workers in fields most impacted by AI.</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link href="/predictions" className={styles.primary}>See the charts <LinkArrow /></Link>
                <TaskExplorerLink placement="home" className={styles.textLink}>Find my job <LinkArrow /></TaskExplorerLink>
              </div>
              <p className={styles.freshness}>
                <ResearchFreshness published={researchCatalog.lastUpdated} />
              </p>
            </header>
            <section className={styles.brief} aria-labelledby="young-worker-evidence">
              <div className={styles.briefEvidence}>
                <h2 id="young-worker-evidence">Did AI cause the drop?</h2>
                <p>Payroll data alone can’t tell us.</p>
                <details>
                  <summary className="w-fit cursor-pointer py-3 text-sm font-semibold text-[var(--accent-text)]">See the numbers</summary>
                  <p>From October 2025 to October 2026, employment fell <strong>4.2%</strong> for workers ages 22 to 25 in jobs where AI could do the most work.</p>
                  <div className={styles.briefLinks}>
                    <a href={researchCatalog.sources["stanford-del-indicators-november-2026"].url}>Stanford’s U.S. payroll study</a>
                    <a href="https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/">Yale’s U.S. tracker</a>
                    <Link href="/predictions/early-career-employment-decline">Studies of young workers</Link>
                  </div>
                </details>
              </div>
            </section>
          </div>
          <HeroPixels />
        </HeroMotion>
      </div>

      <section aria-label="Recent headlines" className={styles.ticker}>
        <NewsTicker />
      </section>

      <section aria-labelledby="research-dashboard" className={styles.desk}>
        <div className={styles.heading}>
          <h2 id="research-dashboard">Research by topic</h2>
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
          <h2 id="explore-ai-impact">Look up a job, place or industry</h2>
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

      <details className={styles.sources} id="what-we-know">
        <summary>What do the numbers mean? <span aria-hidden="true">↘</span></summary>
        <div className="pt-4"><FunnelStrip /></div>
      </details>
    </div>
  );
}
