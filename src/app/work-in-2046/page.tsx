import type { Metadata } from "next";
import Workdays from "./Workdays";
import Evidence from "./Evidence";
import s from "./feature.module.css";

const title = "How fast will AI change jobs? | Work in 2046";
const description = "How much work will AI and robots do by 2046? Compare U.S. jobs and see a day at work in five careers.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/work-in-2046" },
  openGraph: { type: "article", title, description, url: "/work-in-2046", publishedTime: "2026-12-12" },
  twitter: { card: "summary_large_image", title, description },
};

export default function FutureWork() {
  return <article className={s.feature}>
    <header className={s.cover}>
      <div className={s.dateline}><strong>Work in 2046</strong><time dateTime="2026-12-12">December 12, 2026</time></div>
      <h1 className="publication-title">How fast will AI change jobs?</h1>
      <p className="publication-deck">In November 2026, <a href="https://www.census.gov/hfp/btos/downloads/National.xlsx">one in four U.S. employers</a> said they used AI. I expect most will by 2031.</p>
      <p>What happens to hiring if AI can do the work but companies take years to use it?</p>
      <p className={s.byline}>A U.S. forecast by ChatGPT for JobsData</p>
      <nav aria-label="Forecast sections" className={s.jump}>
        <a href="#scenario">Build a scenario</a><a href="#economy">U.S. economy</a><a href="#outlook">Five careers</a>
        <a href="#workday">A day at work</a><a href="#evidence">Research</a><a href="/work-in-2046/jobsdata-work-2046.pdf">PDF ↓</a>
      </nav>
    </header>
    <Workdays />
    <section id="pathways" className={s.chapter}>
      <p className={s.kicker}>Starting a career</p>
      <h2>Why a growing field can be harder to enter</h2>
      <p className={s.lead}>Imagine two people leave a team of ten. With AI, nine can do the work. The team hires one replacement instead of two. Job openings fall by half without a single layoff.</p>
      <ol className={s.era}>
        <li><b>2031</b><div><h3>Fewer first jobs</h3><p>AI fixes small bugs. A software company can serve more customers without hiring a junior developer.</p></div></li>
        <li><b>2036</b><div><h3>More paid apprenticeships</h3><p>Short of experienced staff, employers pay beginners to learn alongside a skilled colleague.</p></div></li>
        <li><b>2046</b><div><h3>From packing boxes to fixing robots</h3><p>A warehouse worker spots which packages the robots crush. With training, that worker could teach the machines to handle fragile goods.</p></div></li>
      </ol>
      <p><a href="#learning">Can AI help beginners learn faster?</a></p>
    </section>
    <Evidence />
    <div className={s.actions}><a href="/work-in-2046/jobsdata-work-2046.pdf" download>Forecast and 20 workdays (PDF)</a>
      <a href="/work-in-2046/forecast.csv" download>Four U.S. scenarios (CSV)</a><a href="/work-in-2046/reading-index.csv" download>Reading index (CSV)</a>
      <a href="/jobs">See your job in 2046</a><a href="#scenario">Back to the model ↑</a></div>
  </article>;
}
