import Link from "next/link";
import TaskExplorerLink from "@/components/TaskExplorerLink";
import { getLastUpdated } from "@/lib/data-loader";
import NewsTicker from "@/components/NewsTicker";
import FeaturedReads, { featuredReadsWeek } from "@/components/FeaturedReads";
import FunnelStrip from "@/components/FunnelStrip";
import HeroTriad from "@/components/HeroTriad";
import SplitFlapWord from "@/components/SplitFlapWord";
import styles from "./HomeEditorial.module.css";

const lastUpdated = new Date(getLastUpdated() + "T12:00:00Z").toLocaleDateString("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

const desks = [
  { title: "Where is the work?", href: "/map", type: "01 / Geography", description: "Explore the employment mix in a place." },
  { title: "Follow the signals", href: "/signals", type: "02 / Industry", description: "Tool downloads and payroll, read separately." },
  { title: "Compare the research", href: "/predictions", type: "03 / Evidence", description: "Jobs, pay, and adoption." },
  { title: "Look up a role", href: "/scorecard", type: "04 / Occupations", description: "Find a role and explore its tasks." },
];

const concepts = [
  ["Productivity", "/productivity"], ["Demand elasticity", "/demand-elasticity"],
  ["The J-Curve", "/j-curve"], ["Historical parallels", "/history"], ["The whole economy", "/task-visualizer/economy"],
];

export default function Home() {
  return (
    <div className={styles.edition}>
      <header className={styles.lead}>
        <div className={styles.grid} aria-hidden="true" />
        <div className={styles.inner}>
          <div className={styles.eyebrow}>
            <span><i aria-hidden="true" /> THE AI LABOR MARKET</span>
            <span>Updated {lastUpdated}</span>
          </div>
          <h1>What’s AI doing<br className="hidden sm:block" /> to <em>work?</em></h1>
          <div className={styles.intro}>
            <div><p>No clear nationwide job losses linked to AI.</p><span className={styles.flap} aria-hidden="true">Tomorrow? <SplitFlapWord /></span></div>
            <TaskExplorerLink placement="home" className={styles.primary}>Explore your job <span aria-hidden="true">↗</span></TaskExplorerLink>
          </div>
          <HeroTriad />
        </div>
      </header>

      <section aria-label="Recent headlines" className={styles.ticker}>
        <NewsTicker />
      </section>

      <section aria-labelledby="research-brief" className={styles.desk}>
        <div className={styles.heading}>
          <div><p>THE READING ROOM</p><h2 id="research-brief">Five important reads.</h2></div>
          <Link href="/learn/reading-list" className={styles.textLink}>The archive ↗</Link>
        </div>
        <p className={styles.week}>Week of <time dateTime={featuredReadsWeek}>{new Date(featuredReadsWeek + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}</time></p>
        <FeaturedReads />
      </section>

      <section aria-labelledby="pick-a-lens" className={styles.desk}>
        <div className={styles.heading}>
          <div><p>THE WORKBENCH</p><h2 id="pick-a-lens">Pick a lens.</h2></div>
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
