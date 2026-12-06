import Link from "next/link";
import TaskExplorerLink from "@/components/TaskExplorerLink";
import { getLastUpdated } from "@/lib/data-loader";
import NewsTicker from "@/components/NewsTicker";
import FeaturedReads, { featuredReadsWeek } from "@/components/FeaturedReads";
import FunnelStrip from "@/components/FunnelStrip";
import SplitFlapWord from "@/components/SplitFlapWord";
import styles from "./HomeEditorial.module.css";

const lastUpdated = new Date(getLastUpdated() + "T12:00:00Z").toLocaleDateString("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

const desks = [
  { title: "AI exposure by region", href: "/map", type: "Map", description: "Compare how exposed local jobs are across U.S. states, metros, and counties." },
  { title: "AI adoption and hiring by industry", href: "/signals", type: "Industry signals", description: "Track AI tool downloads alongside industry payroll data." },
  { title: "AI impact by occupation", href: "/scorecard", type: "Occupation scorecards", description: "See how AI could change a specific role and where people still matter." },
];

const concepts = [
  ["Productivity", "/productivity"], ["Demand elasticity", "/demand-elasticity"],
  ["The J-Curve", "/j-curve"], ["Historical parallels", "/history"], ["The whole economy", "/task-visualizer/economy"],
];

export default function Home() {
  return (
    <div className={styles.edition}>
      <header className={styles.lead}>
        <div className={styles.eyebrow}>
          <span><i aria-hidden="true" /> THE AI LABOR MARKET</span>
          <span>Updated {lastUpdated}</span>
        </div>
        <div className={styles.cover}>
          <div>
            <h1>What’s AI doing<br className="hidden sm:block" /> to <em>work?</em></h1>
            <p className={styles.deck}>Find the studies and data behind how AI is changing jobs, hiring, and pay.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href="/research" className={styles.primary}>Browse the research <span aria-hidden="true">↗</span></Link>
              <TaskExplorerLink placement="home" className={styles.textLink}>Explore your job <span aria-hidden="true">↗</span></TaskExplorerLink>
            </div>
          </div>
          <div className={styles.art} aria-hidden="true">
            <svg viewBox="0 0 360 260" className={styles.weave} focusable="false">
              <defs>
                <linearGradient id="cover-ink" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
                  <stop stopColor="#514ce4" /><stop offset=".5" stopColor="#7864ed" /><stop offset="1" stopColor="#ce674f" />
                </linearGradient>
                <path id="cover-thread" d="M24 185C54 174 38 82 118 75S223 211 273 182 282 45 338 51" />
              </defs>
              <g fill="none" stroke="url(#cover-ink)" strokeWidth="1.4">
                {Array.from({ length: 18 }, (_, i) => (
                  <use key={i} href="#cover-thread" transform={`translate(0 ${i * 3.1 - 25}) rotate(${i * 1.24 - 10.54} 180 130)`} />
                ))}
              </g>
              <circle cx="24" cy="185" r="4.5" fill="#514ce4" />
              <circle cx="338" cy="51" r="4.5" fill="#ce674f" />
              <path d="M122 27v18m-9-9h18M224 221v14m-7-7h14" stroke="#7864ed" strokeWidth="1.5" />
            </svg>
            <div className={styles.flap}>A WORK IN <SplitFlapWord /></div>
          </div>
        </div>
      </header>

      <section aria-label="Recent headlines" className={styles.ticker}>
        <NewsTicker />
      </section>

      <section aria-labelledby="research-dashboard" className={styles.desk}>
        <div className={styles.heading}>
          <div><p>RESEARCH DASHBOARD</p><h2 id="research-dashboard">What does the evidence show?</h2></div>
        </div>
        <p className={styles.week}>Browse by topic, filter by evidence quality, and see the sources behind each chart.</p>
        <nav aria-label="Research topics" className={styles.concepts}>
          <Link href="/predictions" className="font-bold">All research charts ↗</Link>
          <Link href="/predictions#displacement">Job displacement ↗</Link>
          <Link href="/predictions#wages">Wages ↗</Link>
          <Link href="/predictions/early-career-employment-decline">Early-career jobs ↗</Link>
        </nav>
      </section>

      <section aria-labelledby="research-brief" className={styles.desk}>
        <div className={styles.heading}>
          <div><p>THE READING ROOM</p><h2 id="research-brief">This week’s top reads</h2></div>
          <Link href="/learn/reading-list" className={styles.textLink}>The archive ↗</Link>
        </div>
        <p className={styles.week}>Week of <time dateTime={featuredReadsWeek}>{new Date(featuredReadsWeek + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}</time></p>
        <FeaturedReads />
      </section>

      <section aria-labelledby="explore-ai-impact" className={styles.desk}>
        <div className={styles.heading}>
          <div><p>INTERACTIVE TOOLS</p><h2 id="explore-ai-impact">Explore AI’s impact</h2></div>
        </div>
        <div className={styles.lenses}>
          {desks.map((d) => (
            <Link href={d.href} key={d.href} className={styles.lens}>
              <span>{d.type}</span><h3>{d.title} <small aria-hidden="true">↗</small></h3>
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