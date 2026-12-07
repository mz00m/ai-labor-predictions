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
  { title: "AI exposure by region", href: "/map", description: "Compare how exposed local jobs are across U.S. states, metros, and counties." },
  { title: "AI tools and employment by industry", href: "/signals", description: "Track AI tool downloads alongside industry payroll data." },
  { title: "AI impact by occupation", href: "/scorecard", description: "See which tasks AI could change and which still depend on people." },
];

const topics = [
  { key: "jobs", title: "Job displacement", href: "/predictions#displacement" },
  { key: "wages", title: "Wages", href: "/predictions#wages" },
  { key: "entry", title: "Early-career jobs", href: "/predictions/early-career-employment-decline" },
  { key: "adoption", title: "AI adoption", href: "/predictions#adoption" },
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
  ["Productivity", "/productivity"], ["Demand elasticity", "/demand-elasticity"],
  ["The J-Curve", "/j-curve"], ["Historical parallels", "/history"], ["The whole economy", "/task-visualizer/economy"],
];

export default function Home() {
  return (
    <div className={styles.edition}>
      <header className={styles.lead}>
        <HeroMotion>
          <div className={styles.cover}>
            <div>
              <h1 aria-label="What’s AI doing to work?">What’s AI doing to <HeadlineWord /></h1>
              <p className={styles.deck}>Find the studies and data behind how AI is changing jobs, hiring, and pay.</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link href="/predictions" className={styles.primary}>Browse the research <span aria-hidden="true">↗</span></Link>
                <TaskExplorerLink placement="home" className={styles.textLink}>Explore your job <span aria-hidden="true">↗</span></TaskExplorerLink>
              </div>
              <p className={styles.freshness}>
                <ResearchFreshness published={researchCatalog.lastUpdated} />
              </p>
            </div>
            <div className={styles.brief}>
              <div className={styles.briefEvidence}>
                <h2>What the research shows</h2>
                <p>No clear national employment shift tied to AI. Some younger workers in highly exposed roles are doing worse than their peers.</p>
                <div className={styles.briefLinks}>
                  <a href="https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/">National evidence</a>
                  <Link href="/predictions/early-career-employment-decline">Early-career evidence</Link>
                </div>
              </div>
            </div>
          </div>
          <HeroPixels />
        </HeroMotion>
      </header>

      <section aria-label="Recent headlines" className={styles.ticker}>
        <NewsTicker />
      </section>

      <section aria-labelledby="research-dashboard" className={styles.desk}>
        <div className={styles.heading}>
          <h2 id="research-dashboard">Compare studies by topic</h2>
          <Link href="/predictions" className={styles.textLink}>All research charts ↗</Link>
        </div>
        <p className={styles.dashboardIntro}>Pick a topic to compare charts and see the studies behind them.</p>
        <nav aria-label="Research topics" className={styles.topicGrid}>
          {topics.map(({ key, title, href }) => (
            <Link key={key} href={href} className={styles.topicTile}>
              <TopicArt topic={key} />
              <span className={styles.topicLabel}>{title}</span>
              <span className={styles.topicArrow} aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>
      </section>

      <section aria-labelledby="research-brief" className={styles.desk}>
        <div className={styles.heading}>
          <h2 id="research-brief">This week’s top reads</h2>
          <Link href="/learn/reading-list" className={styles.textLink}>The archive ↗</Link>
        </div>
        <p className={styles.dashboardIntro}>New research and reporting worth reading this week on AI and work.</p>
        <p className={styles.week}>Week of <time dateTime={featuredReadsWeek}>{new Date(featuredReadsWeek + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}</time></p>
        <FeaturedReads />
      </section>

      <section aria-labelledby="explore-ai-impact" className={styles.desk}>
        <div className={styles.heading}>
          <h2 id="explore-ai-impact">Explore AI’s impact</h2>
        </div>
        <div className={styles.lenses}>
          {desks.map((d) => (
            <Link href={d.href} key={d.href} className={styles.lens}>
              <h3>{d.title} <small aria-hidden="true">{"↗\uFE0E"}</small></h3>
              <p>{d.description}</p>
            </Link>
          ))}
        </div>
        <div className={styles.concepts}>
          {concepts.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
        </div>
      </section>

      <details className={styles.sources} id="what-we-know">
        <summary>How to read the evidence <span aria-hidden="true">↘</span></summary>
        <div className="pt-4"><FunnelStrip /></div>
      </details>
    </div>
  );
}