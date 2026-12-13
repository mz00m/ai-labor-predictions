import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { jobPreview } from "@/lib/share-job";
import { shareMetadata } from "@/lib/share-metadata";
import { profiles, onetVersion } from "@/lib/occupation-profile-data";
import { drivers, workExamples } from "@/lib/job-guide";
import { describeProjection } from "@/lib/job-trend-ranking";
import { jobTrend, trendSources } from "@/lib/job-trends";
import SearchCombobox from "@/components/SearchCombobox";
import Pathways from "@/components/jobs/Pathways";
import Outlook from "@/components/jobs/Outlook";
import JobTrends from "@/components/jobs/JobTrends";
import styles from "../guide.module.css";

type Props = { params: Promise<{ slug:string }> };
export const revalidate = 3600;
export function generateStaticParams() {
  return Array.from(profiles.keys(),slug=>({slug}));
}
export async function generateMetadata({params}:Props): Promise<Metadata> {
  const {slug} = await params;
  const job = profiles.get(slug);
  if(!job) return {};
  const { section, description, note } = jobPreview(slug);
  const title = note ? job.occupation.title + " · Pay, AI and career options" : job.occupation.title;
  return shareMetadata(`/jobs/${slug}`, {
    title, description, type: "article", section,
    imageAlt: [section, job.occupation.title, note].filter(Boolean).join(" · "),
  });
}

const integer = new Intl.NumberFormat("en-US");
export default async function Page({params}: Props) {
  const {slug}=await params;
  const profile=profiles.get(slug);
  if (!profile) notFound();
  const {occupation, rating}=profile;
  const trend=jobTrend(slug);
  const work=workExamples(profile);
  const ranked=rating && drivers(rating.scores);
  const first=ranked?.[0];
  const grouped=trend && trend.roles.length>1;
  const mixed = grouped && trend.roles.some(r=>r.changePct<0) && trend.roles.some(r=>r.changePct>0);
  const hourly=trend && !grouped && trend.roles[0].hourly ? trend.roles[0].wage2025 : null;
  return <article className={styles.guide}>
    <div className={styles.crumb}>
      <Link href="/jobs">← All jobs</Link>
      <SearchCombobox jobsOnly compact />
    </div>
    <header className={styles.intro}>
      <h1 className="publication-title">{occupation.title}</h1>
      {trend ? <p>U.S. projections show <strong>{describeProjection(trend)}</strong>
        {grouped && " across these "+trend.roles.length+" occupations"} from 2025 to 2035.
        {mixed && <> Some roles could grow while others shrink. <a className="underline" href="#trends">Check your role</a>.</>}
      </p> :
        <p>Explore the work and training involved in military service.</p>}
      <nav className={styles.jump} aria-label="Job guide">
        <a href="#tasks">AI and tasks</a>
        {trend && <a href="#trends">Jobs and pay</a>}
        <a href="#outlook">Your future workweek</a>
        <a href="#paths">Other careers</a>
      </nav>
      {trend && <dl className={styles.numbers}>
        <div><dt>U.S. jobs · 2025</dt><dd>{integer.format(trend.jobs2025)}</dd></div>
        <div><dt>{hourly ? "Median hourly pay" : grouped ? "Median pay" : "Median annual pay"} · May 2025</dt>
          <dd>{trend.pay2025 ? "$"+integer.format(trend.pay2025) : hourly ? "$"+hourly.toFixed(2) :
            grouped ? <a href="#trends">By role ↓</a> : "Unavailable"}</dd></div>
        <div><dt>Openings per year · 2025–35 forecast</dt><dd>{trend.openings ? integer.format(trend.openings) : "<100"}</dd></div>
      </dl>}
      {trend && <p className={styles.source}>
        <a href={trendSources.table}>BLS projections</a> include self-employment and openings to replace people who retire or change careers. <a href={occupation.blsUrl}>Pay</a> covers employees only.
      </p>}
    </header>
    <section id="tasks" className={styles.tasks}>
      <h2>Which tasks could AI help with?</h2>
      <div className={styles.pair}>
          <div><h3>With AI</h3><p>{work.assisted}</p></div>
          <div><h3>In your hands</h3><p>{work.judgment}</p></div>
      </div>
      {rating && ranked && first ? <>
        <div className={styles.gauge}>
          <div className={styles.value}>
            <span>Automation score</span>
            <strong>{rating.scores.netRisk100}<small>/100</small></strong>
            <div className={styles.track} aria-hidden="true"><div style={{width:rating.scores.netRisk100+"%"}} /></div>
          </div>
          <div>
            <p><b>Biggest factor</b> · {first.reason}</p>
            <p className={styles.source}>This measures pressure to automate. It can’t predict whether you’ll lose your job.</p>
          </div>
        </div>
        <details>
          <summary>What raises or lowers this score?</summary>
          <p>JobsData starts at 50. Each bar shows how many points a factor adds or takes away compared with a middle rating of 5 out of 10.</p>
          {ranked.map(({key,label,points})=><div key={key} className={styles.driver}>
            <span>{label}</span>
            <span aria-hidden="true"><i style={{width:Math.abs(points)/30*100+"%",left:(points<0?50+points/30*100:50)+"%",background:points<0?"#147363":"#5651c9"}}/></span>
            <b>{Math.abs(points)<.05?"0":(points>0?"+":"−")+Math.abs(points).toFixed(1)}</b>
          </div>)}
          <p><Link href={"/occupation-exposure/"+slug}>See the five ratings and sources →</Link></p>
        </details>
        <nav aria-label="More about today's tasks" className={styles.jump}>
          <Link href={"/scorecard/"+slug}>Tools and skills to try</Link>
          {work.links.map(({id,title})=><Link key={id} href={"/task-visualizer?job="+id}>Explore tasks · {title}</Link>)}
        </nav>
      </> : <p>We don’t have enough reliable task data to score this occupation. <a href={occupation.blsUrl}>Read the BLS job description</a>.</p>}
    </section>
    <JobTrends slug={slug} />
    <Outlook slug={slug} />
    <Pathways slug={slug} />
    <footer className={styles.foot}>
      <h2>Keep exploring</h2>
      <nav className={styles.jump} aria-label="Other ways to explore work">
        <Link href="/jobs#growing">Growing jobs</Link><Link href="/map">Jobs in your county</Link><Link href="/companies">What employers report</Link>
        <Link href="/track-record">Check past forecasts</Link>
        <Link href="/weekly">Weekly report</Link>
      </nav>
      <details>
        <summary>Sources and assumptions</summary>
        <p>U.S. jobs and pay come from the <a href={occupation.blsUrl}>Bureau of Labor Statistics</a>. The forecasts cover all causes of job growth and decline.</p>
        <p>The task examples illustrate how someone might use AI. JobsData estimates automation pressure separately from the BLS outlook. <Link href={"/occupation-exposure/"+slug}>Job data and methods</Link></p>
        <p>Job titles, activities and related careers adapted from <a href="https://www.onetcenter.org/database.html">O*NET {onetVersion}</a>, U.S. Department of Labor, ETA, under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
      </details>
    </footer>
  </article>;
}
