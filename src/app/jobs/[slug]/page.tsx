import { profileName } from "@/lib/job-directory";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { jobPreview } from "@/lib/share-job";
import { shareMetadata } from "@/lib/share-metadata";
import { profiles, onetVersion } from "@/lib/occupation-profile-data";
import { drivers, workExamples } from "@/lib/job-guide";
import { JobFocus, JobSummary } from "@/components/jobs/JobFocus";
import { roleGuides } from "@/lib/job-evidence";
import { jobTrend } from "@/lib/job-trends";
import SearchCombobox from "@/components/SearchCombobox";
import Pathways from "@/components/jobs/Pathways";
import Outlook from "@/components/jobs/Outlook";
import JobTrends from "@/components/jobs/JobTrends";
import ReaderFeedback from "@/components/ReaderFeedback";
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
  const title = note ? profileName(job.occupation) + " · Pay, AI and career options" : profileName(job.occupation);
  return shareMetadata(`/jobs/${slug}`, {
    title, description, type: "article", section,
    imageAlt: [section, profileName(job.occupation), note].filter(Boolean).join(" · "),
  });
}


export default async function Page({params}: Props) {
  const {slug}=await params;
  const profile=profiles.get(slug);
  if (!profile) notFound();
  const {occupation, rating}=profile;
  const trend=jobTrend(slug);
  const work=workExamples(profile);
  const guides = roleGuides(trend);
  const ranked=rating && drivers(rating.scores);
  const first=ranked?.[0];
  const grouped=trend && trend.roles.length>1;
  return <article className={styles.guide}>
    <div className={styles.crumb}>
      <Link href="/jobs">← All occupations</Link>
      <SearchCombobox jobsOnly compact />
    </div>
    <JobFocus key={slug} trend={trend}>
    <JobSummary title={profileName(occupation)}
      guides={guides} />
    <section id="tasks" className={styles.tasks}>
      <h2>Which tasks could AI help with?</h2>
      {(grouped || Object.values(guides).some(g => g.definitions.length > 1)) &&
        <p className={styles.scope}>The examples{rating && ", automation score"} and future workweek describe the broader {profileName(occupation)} profile. Individual specialties can differ.</p>}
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
    </JobFocus>
    <ReaderFeedback key={slug} surface="careers" />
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
        <p>Job titles, activities and related careers adapted from <a href="https://www.onetcenter.org/db_releases.html">O*NET® {onetVersion}</a>, U.S. Department of Labor, Employment and Training Administration, under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
      </details>
    </footer>
  </article>;
}
