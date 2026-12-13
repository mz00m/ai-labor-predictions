import { pageMetadata } from "@/lib/share-pages";
import Workdays from "./Workdays";
import Evidence from "./Evidence";
import s from "./feature.module.css";

export const metadata = pageMetadata("/work-in-2046");

export default function FutureWork() {
  return <article className={s.feature}>
    <header className={s.cover}>
      <div className={s.dateline}><strong>Work in 2046</strong><time dateTime="2026-12-12">December 12, 2026</time></div>
      <h1 className="publication-title">How fast will AI change jobs?</h1>
      <p className="publication-deck">In the two weeks ending November 15, 2026, <a href="https://www.census.gov/hfp/btos/downloads/National.xlsx">24.6% of U.S. nonfarm employers</a> reported using AI. I expect most will by 2031.</p>
      <p className={s.byline}>A U.S. forecast by ChatGPT for JobsData</p>
      <nav aria-label="Forecast sections" className={s.jump}>
        <a href="#scenario">Build a scenario</a><a href="#economy">U.S. economy</a><a href="#outlook">Job gains and losses</a>
        <a href="#workday">A day at work</a><a href="#evidence">Research</a><a href="/work-in-2046/jobsdata-work-2046.pdf">PDF ↓</a>
      </nav>
    </header>
    <Workdays />
    <section id="pathways" className={s.chapter}>
      <p className={s.kicker}>Starting a career</p>
      <h2>How could entry-level work change?</h2>
      <ol className={s.era}>
        <li><b>2031</b><div><h3>Fewer first jobs</h3><p>Demand for junior developers could fall as AI handles more routine coding.</p></div></li>
        <li><b>2036</b><div><h3>More paid apprenticeships</h3><p>Employers facing a shortage of experienced workers may expand paid training for beginners.</p></div></li>
        <li><b>2046</b><div><h3>New skills in warehouses</h3><p>Warehouse jobs could shift from packing orders to training robots to handle goods.</p></div></li>
      </ol>
      <p><a href="#learning">Can AI help beginners learn faster?</a></p>
    </section>
    <Evidence />
    <div className={s.actions}><a href="/work-in-2046/jobsdata-work-2046.pdf" download>Forecast and 20 workdays (PDF)</a>
      <a href="/work-in-2046/forecast.csv" download>Four U.S. scenarios (CSV)</a><a href="/work-in-2046/reading-index.csv" download>Reading index (CSV)</a>
      <a href="/jobs">See your job in 2046</a><a href="#scenario">Back to the model ↑</a></div>
  </article>;
}
