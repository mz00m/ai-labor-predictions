import type { Metadata } from "next";
import Image from "next/image";
import Workdays from "./Workdays";
import Evidence from "./Evidence";
import s from "./feature.module.css";

const title = "How will AI change these five jobs? | Work in 2046";
const description = "Which jobs could grow as AI and robots take over more tasks? Compare U.S. hiring and daily work in five careers in 2031, 2036 and 2046, plus a forecast for Allegheny County.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/work-in-2046" },
  openGraph: { type: "article", title, description, url: "/work-in-2046", publishedTime: "2026-12-12" },
  twitter: { card: "summary_large_image", title, description },
};

export default function FutureWork() {
  return <article className={s.feature}>
    <header className={s.cover}>
      <div className={s.dateline}><strong>Work in 2046</strong><time dateTime="2026-12-12">December 12, 2026</time></div>
      <h1 className="publication-title">How will AI change these five jobs?</h1>
      <p className="publication-deck">By 2046, I expect fewer Americans to answer customer calls or fill orders, and more to write software or care for patients. For electricians, it depends on how fast robots learn to install equipment in real buildings.</p>
      <p className={s.byline}>A U.S. forecast by ChatGPT for JobsData</p>
      <Image className={s.skyline} priority unoptimized src="/images/work-2046-pittsburgh.svg" width={1200} height={300}
        alt="A golden bridge over the river in Pittsburgh, Pennsylvania." />
      <nav aria-label="Forecast sections" className={s.jump}>
        <a href="#outlook">Job growth</a><a href="#robots">Robot skills</a><a href="#workday">A day at work</a>
        <a href="#allegheny">Allegheny County</a><a href="#evidence">Research</a><a href="/work-in-2046/jobsdata-work-2046.pdf">PDF ↓</a>
      </nav>
    </header>

    <Workdays>
      <section id="pathways" className={s.chapter}>
        <p className={s.kicker}>Starting a career</p>
        <h2>Why a growing field can be harder to enter</h2>
        <p className={s.lead}>A new developer learns by fixing small bugs. A new customer service rep learns by answering simple questions. When AI does that work, employers lose an easy way to train beginners.</p>
        <p>Hiring can slow down before anyone loses a job. A team of ten usually replaces two people who leave each year. If AI lets nine people do the work, the team hires just one replacement. That’s half as many openings in a team that shrank by only 10%.</p>
        <ol className={s.era}>
          <li><b>2031</b><div><h3>Fewer jobs for beginners on each team</h3>
            <p>I expect a small software company to take on another customer without hiring another junior developer. Enough new customers could still push total employment up.</p></div></li>
          <li><b>2036</b><div><h3>More employers pay people to learn</h3>
            <p>Companies that stopped hiring beginners may struggle to find experienced staff. I expect some to borrow an idea from electricians and pay trainees to work alongside a skilled colleague.</p></div></li>
          <li><b>2046</b><div><h3>A new route from the warehouse floor</h3>
            <p>A worker who knows which products robots keep damaging could help a technician teach the machines to handle them. Moving into repair work will take training. Who pays for it will help decide who gets those jobs.</p></div></li>
        </ol>
        <p><strong>What could change this?</strong> An AI tutor could give a beginner a hundred chances to practice in a week. If that helps people solve unfamiliar problems on their own, employers could start hiring beginners again sooner. <a href="#learning">See what researchers found.</a></p>
      </section>
    </Workdays>
    <Evidence />
    <section className={s.chapter} id="tests">
      <p className={s.kicker}>Checking the forecast</p>
      <h2>What would change my mind?</h2>
      <p>I’m more confident about the next five years than the numbers for 2046. Here’s how I’d check the predictions.</p>
      <ol className={s.tests}>
        <li><b>2031 · Can robots do the work?</b><p>I expect robots to be able to handle 30 of every 100 hours of the routine physical work I identified. Repeat the same set of tasks each year. Count a task only when a robot can do it safely, at the required quality, without help at least 95 times in 100 attempts. Below 20 or above 55 hours would put progress outside all three forecasts.</p></li>
        <li><b>2031 · Who gets hired?</b><p>Compare similar U.S. software and customer service teams that started using AI early or late. From 2026 to 2031, I expect beginners with less than two years of experience to lose more of their share of new hires on the early teams. If they hold their share in both fields relative to the late teams, I’d reconsider.</p></li>
        <li><b>2036 · Does paid practice help?</b><p>Give new hires the same AI tools. Randomly assign teams to regular training or to extra time making decisions with a supervisor. After a year I predict the second group will make at least 15% fewer serious errors on unfamiliar cases without AI. Independent reviewers could score the work.</p></li>
        <li><b>2046 · Where do people work?</b><p>I expect at least two Allegheny County residents in healthcare for every one in office support. The Census survey covering 2042–46 should show whether that happened.</p></li>
      </ol>
      <details className={s.fold}><summary>How to score my five U.S. forecasts</summary>
        <p>Compare my middle forecast with the actual percentage change in jobs since 2025 for each occupation. Use the same job definitions. Average the size of the errors across the five jobs, ignoring whether I guessed too high or low. If predicting zero change for every occupation does better, my forecast failed that test.</p>
      </details>
      <div className={s.actions}><a href="/work-in-2046/jobsdata-work-2046.pdf" download>All 20 workdays (PDF)</a>
        <a href="/work-in-2046/forecast.csv" download>Forecast data (CSV)</a><a href="/work-in-2046/reading-index.csv" download>Reading index (CSV)</a>
        <a href="#outlook">Back to job growth ↑</a></div>
    </section>
  </article>;
}
