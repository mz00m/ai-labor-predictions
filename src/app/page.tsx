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
  { key: "jobs", tone: "plum", title: "Job displacement", href: "/predictions#displacement" },
  { key: "wages", tone: "clay", title: "Wages", href: "/predictions#wages" },
  { key: "entry", tone: "blue", title: "Early-career jobs", href: "/predictions/early-career-employment-decline" },
  { key: "adoption", tone: "green", title: "AI adoption", href: "/predictions#adoption" },
] as const;

function TopicArt({ topic }: { topic: (typeof topics)[number]["key"] }) {
  return (
    <svg className={styles.topicArt} aria-hidden="true" focusable="false" viewBox="0 0 152 80" fill="none">
      {topic === "jobs" && (
        <>
          <path d="M22 59h108" stroke="currentColor" opacity=".22" />
          <rect x="31" y="32" width="27" height="27" rx="2" fill="currentColor" opacity=".2" />
          <rect x="59" y="32" width="27" height="27" rx="2" stroke="currentColor" strokeDasharray="3 3" opacity=".47" />
          <rect x="87" y="32" width="27" height="27" rx="2" fill="currentColor" opacity=".46" />
          <rect x="60" y="13" width="25" height="25" rx="2" fill="var(--topic-paper)" stroke="currentColor" strokeWidth="1.6" transform="rotate(-12 72.5 25.5)" />
        </>
      )}
      {topic === "wages" && (
        <>
          <path d="M24 59h104" stroke="currentColor" opacity=".22" />
          <path d="M38 16v49m25-49v49m25-49v49m25-49v49" stroke="currentColor" opacity=".14" />
          <path d="M34 49h33m-12-14h40m-20-14h44" stroke="currentColor" strokeWidth="6" strokeLinecap="round" opacity=".28" />
          <circle cx="50" cy="49" r="4" fill="currentColor" />
          <circle cx="76" cy="35" r="4" fill="currentColor" />
          <circle cx="95" cy="21" r="4" fill="currentColor" />
        </>
      )}
      {topic === "entry" && (
        <>
          <path d="M24 63h103" stroke="currentColor" opacity=".22" />
          <path d="M35 63V51h26V39h26V27h26v36Z" fill="currentColor" opacity=".15" />
          <path d="M35 63V51h26V39h26V27h26" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="51" cy="41" r="5" fill="currentColor" />
          <path d="M120 14v13m-6.5-6.5h13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity=".5" />
        </>
      )}
      {topic === "adoption" && (
        <>
          <path d="M41 40h69M56 24l20 16 20 16m0-32L76 40 56 56" stroke="currentColor" strokeWidth="1.5" opacity=".42" />
          <circle cx="41" cy="40" r="7" fill="var(--topic-paper)" stroke="currentColor" opacity=".68" />
          <circle cx="110" cy="40" r="7" fill="var(--topic-paper)" stroke="currentColor" opacity=".68" />
          <circle cx="76" cy="40" r="11" fill="currentColor" />
          <circle cx="56" cy="24" r="4" fill="currentColor" opacity=".45" />
          <circle cx="96" cy="24" r="4" fill="currentColor" opacity=".45" />
          <circle cx="56" cy="56" r="4" fill="currentColor" opacity=".45" />
          <circle cx="96" cy="56" r="4" fill="currentColor" opacity=".45" />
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
          {topics.map(({ key, tone, title, href }) => (
            <Link key={key} href={href} className={styles.topicTile} data-tone={tone}>
              <TopicArt topic={key} />
              <span className={styles.topicLabel}>{title} <span aria-hidden="true">↗</span></span>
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