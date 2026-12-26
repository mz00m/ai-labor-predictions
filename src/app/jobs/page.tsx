import Link from "next/link";
import { pageMetadata } from "@/lib/share-pages";
import GrowingJobs from "@/components/jobs/GrowingJobs";
import JobFinder from "@/components/jobs/TaskSearch";
import { jobPath, jobTitles, profileName } from "@/lib/job-directory";
import { growthRows, trendSources, occupationFields } from "@/lib/job-trends";
import { prettyCategory } from "@/components/map/types";
import sources from "@/data/confirmed-sources.json";
import styles from "./guide.module.css";

export const metadata = pageMetadata("/jobs");
const groups = [...new Set(jobTitles.map(o=>o.category))].sort();
export default function Jobs() {
  const roles = growthRows("all");
  const byCode = new Map(roles.map(role => [role.code, role]));
  return <article className={styles.guide}>
    <header className={styles.intro}>
      <h1 className="publication-title">What’s changing in your occupation?</h1>
      <p>Read what people in the field are seeing, then compare pay, skills and employment projections for {roles.length} U.S. occupations.</p>
    </header>
    <JobFinder>
      <p className={styles.source}>Try a title, abbreviation or occupation code. Some Spanish titles work too. Results are in English.</p>
      <nav className={styles.jump} aria-label="Explore careers">
        <a href="#by-task">Search by task</a>
        <a href="#occupations">All occupations</a>
        <a href="#directory">Career guides</a>
        <Link href="/jobs/graphic-designers">Graphic designers</Link>
        <Link href="/jobs/registered-nurses">Registered nurses</Link>
        <Link href="/jobs/software-developers">Software developers</Link>
      </nav>
      <details className={styles.reading}>
        <summary>Why compare industry news with the employment numbers?</summary>
        <p>A machine can take over a task at one plant while the occupation grows elsewhere.
          We chose reports that let you see where a change happened, who described it and what remains uncertain.</p>
        <p>Two pieces helped shape these guides. Ben Glasner, Nathan Goldschlag and Cardiff Garcia
          looked at <a href={sources.sources["glasner-goldschlag-garcia-young-workers-2026-12"].url}>young workers at EIG</a>.
          Jason Furman compared <a href={sources.sources["furman-ai-and-jobs-so-far-2026"].url}>employment across industries at Econvitals</a>.
          See the <Link href="/reality-check">JobsData reality check</Link> for a closer look.</p>
      </details>
      <GrowingJobs roles={roles} fields={occupationFields} sources={trendSources} />
    </JobFinder>
    <section id="occupations" className={styles.directory}>
      <h2>Browse {roles.length} U.S. occupations</h2>
      <p>Choose the work closest to yours. Employers often use different titles for the same occupation.</p>
      {occupationFields.map(({ name, codes }) =>
        <details key={name}>
          <summary>{name} <span>({codes.length})</span></summary>
          <ul>{codes.map(code => byCode.get(code)!).sort((a,b) => a.title.localeCompare(b.title, "en-US"))
            .map(row => <li key={row.code}><Link prefetch={false} href={jobPath(row)}>{row.title}</Link></li>)}</ul>
        </details>)}
      <p className={styles.source}>U.S. Bureau of Labor Statistics · <a href={trendSources.table}>2025–35 projections</a> and <a href="https://www.bls.gov/emp/classifications-crosswalks/nem-onet-to-soc-crosswalk.xlsx">O*NET crosswalk (Excel)</a>.</p>
    </section>
    <section id="directory" className={styles.directory}>
      <h2>Browse {jobTitles.length} U.S. career guides</h2>
      <p>These guides add career paths and examples of how AI could change the work. One guide can cover several occupations.</p>
      {groups.map(category=>{
        const items = jobTitles.filter(job=>job.category===category);
        return <details key={category}>
          <summary>{prettyCategory(category)} <span>({items.length})</span></summary>
          <ul>{items.map(job=><li key={job.slug}><Link prefetch={false} href={"/jobs/"+job.slug}>{profileName(job)}</Link></li>)}</ul>
        </details>;
      })}
      <p className={styles.source}>Job titles adapted from <a href="https://www.onetcenter.org/db_releases.html">O*NET® 31.0</a> and <a href="https://www.onetcenter.org/spanish.html">Spanish search terms (2013 and 2020)</a>, U.S. Department of Labor, Employment and Training Administration, under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The department hasn’t reviewed or endorsed these adaptations.</p>
    </section>
  </article>;
}
