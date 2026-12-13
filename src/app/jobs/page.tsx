import Link from "next/link";
import type { Metadata } from "next";
import SearchCombobox from "@/components/SearchCombobox";
import GrowingJobs from "@/components/jobs/GrowingJobs";
import { growthRows, trendSources } from "@/lib/job-trends";
import { jobTitles } from "@/lib/job-search";
import { prettyCategory } from "@/components/map/types";
import styles from "./guide.module.css";

export const metadata: Metadata = {
  title: "What could AI change in your job?",
  description: "Find a U.S. job to see pay, openings, daily tasks and careers with similar skills.",
  alternates:{canonical:"/jobs"},
};
const groups = [...new Set(jobTitles.map(o=>o.category))].sort();
export default function Jobs() {
  const roles = growthRows();
  const covered = new Set(roles.map(r => r.slug));
  const fields = groups.map(category => ({
    name: prettyCategory(category),
    slugs: jobTitles.filter(j => j.category === category && covered.has(j.slug)).map(j => j.slug),
  })).filter(f => f.slugs.length);
  return <article className={styles.guide}>
    <header className={styles.intro}>
      <h1 className="publication-title">What could AI change in your job?</h1>
      <p>See pay, daily tasks and which jobs are growing.</p>
    </header>
    <div className={styles.lookup}><SearchCombobox jobsOnly /></div>
    <nav className={styles.jump} aria-label="Explore jobs">
      <a href="#directory">All job profiles</a>
      <Link href="/jobs/graphic-designers">Graphic designers</Link>
      <Link href="/jobs/registered-nurses">Registered nurses</Link>
      <Link href="/jobs/software-developers">Software developers</Link>
    </nav>
    <GrowingJobs roles={roles} fields={fields} sources={trendSources} />
    <section id="directory" className={styles.directory}>
      <h2>Browse {jobTitles.length} U.S. job profiles</h2>
      {groups.map(category=>{
        const items = jobTitles.filter(job=>job.category===category);
        return <details key={category}>
          <summary>{prettyCategory(category)} <span>({items.length})</span></summary>
          <ul>{items.map(job=><li key={job.slug}><Link prefetch={false} href={"/jobs/"+job.slug}>{job.title}</Link></li>)}</ul>
        </details>;
      })}
      <p className={styles.source}>Job titles adapted from <a href="https://www.onetcenter.org/database.html">O*NET 31.0</a>, U.S. Department of Labor, ETA, under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
    </section>
  </article>;
}
