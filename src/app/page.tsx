import { pageMetadata } from "@/lib/share-pages";
import { ChartLineIcon } from "@phosphor-icons/react/dist/ssr/ChartLine";
import { HandCoinsIcon } from "@phosphor-icons/react/dist/ssr/HandCoins";
import { GraduationCapIcon } from "@phosphor-icons/react/dist/ssr/GraduationCap";
import { UsersThreeIcon } from "@phosphor-icons/react/dist/ssr/UsersThree";
import { MapPinIcon } from "@phosphor-icons/react/dist/ssr/MapPin";
import { BriefcaseIcon } from "@phosphor-icons/react/dist/ssr/Briefcase";
import { ChartBarIcon } from "@phosphor-icons/react/dist/ssr/ChartBar";
import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr/CaretDown";
import GrowthSnapshot from "@/components/growth/GrowthSnapshot";
import LinkArrow from "@/components/LinkArrow";
import Link from "next/link";
import SearchCombobox from "@/components/SearchCombobox";
import { hiringContext, payroll } from "@/lib/early-career-evidence";
import { latestReport, weeklyDate } from "@/lib/weekly-report";
import researchCatalog from "@/data/confirmed-sources.json";
import { countPublicSourceLinks } from "@/lib/research-catalog";
import NewsTicker from "@/components/NewsTicker";
import FeaturedReads, { featuredReadsWeek } from "@/components/FeaturedReads";
import TaskExplorerLink from "@/components/TaskExplorerLink";
import FunnelStrip from "@/components/FunnelStrip";
import { HeadlineWord, HeroMotion } from "./HeroMotion";
import HeroPixels from "./HeroPixels";
import ResearchFreshness from "./ResearchFreshness";
import styles from "./HomeEditorial.module.css";

export const metadata = pageMetadata("/");

const reportSource = researchCatalog.sources[payroll.source.id];
const publicSourceCount = countPublicSourceLinks(Object.values(researchCatalog.sources));

const desks = [
  { title: "Your county", href: "/map", description: "Where are jobs growing or shrinking?" },
  { title: "Your industry", href: "/signals", description: "Where are employers adding jobs?" },
  { title: "Your career", href: "/jobs", description: "What’s happening in your occupation?" },
];

const topics = [
  { key: "jobs", Icon: ChartLineIcon, title: "Job gains and losses", href: "/growth" },
  { key: "wages", Icon: HandCoinsIcon, title: "Wages", href: "/predictions#wages" },
  { key: "entry", Icon: GraduationCapIcon, title: "Young workers", href: "/predictions/early-career-employment-decline" },
  { key: "adoption", Icon: UsersThreeIcon, title: "Who uses AI", href: "/predictions#adoption" },
] as const;

const concepts = [
  ["Which jobs are growing?", "/jobs#growing"], ["Try the AI jobs forecast", "/work-in-2046"], ["Compare daily tasks", "/task-visualizer"],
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
              <h1 aria-label="What does AI mean for your career?">What does AI<br /> mean for your <HeadlineWord /></h1>
              <p className={styles.deck}>Compare pay and job projections with what people in your field are reporting.</p>
              <div className={styles.lookup}>
                <SearchCombobox jobsOnly />
                <nav aria-label="Quick links" className={styles.shortcut}>
                  <Link href="/jobs"><BriefcaseIcon aria-hidden="true" size={17} weight="duotone" />All careers</Link>
                  <Link href="/map"><MapPinIcon aria-hidden="true" size={17} weight="duotone" />My county</Link>
                  <Link href="/predictions"><ChartBarIcon aria-hidden="true" size={17} weight="duotone" />Charts</Link>
                </nav>
              </div>
              <p className={styles.freshness}><ResearchFreshness published={researchCatalog.lastUpdated} sourceCount={publicSourceCount} /></p>
            </header>
            <HeroPixels />
            <section className={styles.brief} aria-labelledby="young-worker-evidence">
              <div className={styles.briefEvidence}>
                <h2 id="young-worker-evidence">Fewer young workers in the most AI-exposed jobs</h2>
                <figure className={styles.payroll}>
                  <figcaption>Year-over-year change in employment for ages <span className="whitespace-nowrap">22–25</span> at the same U.S. firms</figcaption>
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
                <p>These figures can’t isolate AI’s role in the decline.</p>
                <div className={styles.briefLinks}>
                  <a href={reportSource.url}>Stanford &amp; ADP (PDF)</a>
                  <Link href={hiringContext}>What could explain it? <LinkArrow /></Link>
                </div>
              </div>
            </section>
          </div>
        </HeroMotion>
      </div>

      <GrowthSnapshot />

      <section aria-label="Recent headlines" className={styles.ticker}>
        <NewsTicker />
      </section>

      <nav className={styles.updates} aria-label="New research">
        <Link href="/weekly">
          <span>Week ending {weeklyDate(latestReport.date, true)} <LinkArrow /></span>
          <b>{latestReport.headline}</b>
        </Link>
        <Link href="/reality-check">
          <span>AI jobs reality check <LinkArrow /></span>
          <b>Is AI taking jobs from young workers?</b>
        </Link>
        <Link href="/companies">
          <span>Company reports <LinkArrow /></span>
          <b>Who’s hiring, growing or cutting jobs?</b>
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
          {topics.map(({ key, title, href, Icon }) => (
            <Link key={key} href={href} className={styles.topicTile}>
              <Icon className={styles.topicArt} weight="duotone" aria-hidden="true" />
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
          {concepts.map(([label, href]) => href === "/task-visualizer" ? <TaskExplorerLink key={href} placement="home">{label}</TaskExplorerLink> : <Link href={href} key={href}>{label}</Link>)}
        </div>
      </section>

      <div className={styles.evidenceLinks}>
        <Link href="/data-sources">Check release dates <LinkArrow /></Link>
        <Link href="/methodology">How to read the numbers <LinkArrow /></Link>
        <Link href="/research">Research library <LinkArrow /></Link>
      </div>
      <details className={styles.sources} id="what-we-know">
        <summary>What else have researchers found? <CaretDownIcon aria-hidden="true" className="inline-block" weight="bold" /></summary>
        <div className="pt-4"><FunnelStrip /></div>
      </details>
    </div>
  );
}
