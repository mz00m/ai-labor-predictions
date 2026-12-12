import type { Metadata } from "next";
import Workdays from "./Workdays";
import Evidence from "./Evidence";
import s from "./feature.module.css";

const title = "How fast will AI change jobs? | Work in 2046";
const description = "Build a U.S. jobs scenario through 2046. Set the pace of AI and robotics, see when employers use them and compare the effects across 22 occupation groups.";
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
      <p className="publication-deck">In November 2026, <a href="https://www.census.gov/hfp/btos/downloads/National.xlsx">about one in four U.S. employers</a> said they used AI. A company counts whether one person drafts an email or a whole department uses AI every day.</p>
      <p>I expect most employers to use AI by 2031. How much work they hand over will matter more for hiring.</p>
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
      <p className={s.lead}>A new developer learns by fixing small bugs. A new customer service rep learns by answering simple questions. When AI does that work, employers lose an easy way to train beginners.</p>
      <p>Hiring can slow down before anyone loses a job. A team of ten usually replaces two people who leave each year. If AI lets nine people do the work, the team hires just one replacement. That’s half as many openings in a team that shrank by only 10%.</p>
      <ol className={s.era}>
        <li><b>2031</b><div><h3>Fewer jobs for beginners on each team</h3><p>I expect a small software company to take on another customer without hiring another junior developer. Enough new customers could still push total employment up.</p></div></li>
        <li><b>2036</b><div><h3>More employers pay people to learn</h3><p>Companies that stopped hiring beginners may struggle to find experienced staff. I expect some to borrow an idea from electricians and pay trainees to work alongside a skilled colleague.</p></div></li>
        <li><b>2046</b><div><h3>A new route from the warehouse floor</h3><p>A worker who knows which products robots keep damaging could help a technician teach the machines to handle them. Moving into repair work will take training. Who pays for it will help decide who gets those jobs.</p></div></li>
      </ol>
      <p><strong>What could change this?</strong> An AI tutor could give a beginner a hundred chances to practice in a week. If that helps people solve unfamiliar problems on their own, employers could start hiring beginners again sooner. <a href="#learning">See what researchers found.</a></p>
    </section>
    <Evidence />
    <div className={s.actions}><a href="/work-in-2046/jobsdata-work-2046.pdf" download>Forecast and 20 workdays (PDF)</a>
      <a href="/work-in-2046/forecast.csv" download>Four U.S. scenarios (CSV)</a><a href="/work-in-2046/reading-index.csv" download>Reading index (CSV)</a>
      <a href="#scenario">Back to the model ↑</a></div>
  </article>;
}
