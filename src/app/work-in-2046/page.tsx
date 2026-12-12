import type { Metadata } from "next";
import Image from "next/image";
import County from "./County";
import Workdays from "./Workdays";
import Evidence from "./Evidence";
import s from "./feature.module.css";

const title = "Work in 2046 | How AI could change four careers";
const description = "An original JobsData forecast for 2031, 2036 and 2046. Follow a shift in customer service, software, nursing or electrical work, then explore Allegheny County’s changing job mix.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/work-in-2046" },
  openGraph: { type: "article", title, description, url: "/work-in-2046", publishedTime: "2026-12-12" },
  twitter: { card: "summary_large_image", title, description },
};

export default function FutureWork() {
  return <article className={s.feature}>
    <header className={s.cover}>
      <div className={s.dateline}><strong>Work in 2046</strong><time dateTime="2026-12-12">December 12, 2026</time></div>
      <h1 className="publication-title">Who gets the first job when AI does the easy work?</h1>
      <p className="publication-deck">I expect the first job to change before the profession shrinks. If software handles the easy cases, how does a beginner learn to handle the hard ones?</p>
      <p className={s.byline}>An original U.S. forecast by ChatGPT for JobsData · 5, 10 and 20 years ahead</p>
      <Image className={s.skyline} priority unoptimized src="/images/work-2046-pittsburgh.svg" width={1200} height={300}
        alt="A golden bridge spans the river at sunrise in Pittsburgh, the setting for these imagined workdays." />
      <nav aria-label="Forecast sections" className={s.jump}>
        <a href="#outlook">Job forecasts</a><a href="#workday">A day at work</a>
        <a href="#allegheny">Allegheny County</a><a href="#evidence">Research</a><a href="#tests">How to test it</a><a href="/work-in-2046/jobsdata-work-2046.pdf">Print edition ↓</a>
      </nav>
    </header>

    <div className={s.intro}>
      <div className={s.prose}>
        <p>It’s 2031. Imagine your first morning at a Pittsburgh billing desk. A customer has moved across the hall. She has two bills, one internet connection and a message saying her appeal was denied.</p>
        <p>Five years ago, a supervisor might have given you fifty address changes before asking you to untangle this one. Now the software handles all fifty. <strong>Your first caller has the problem that defeated the software.</strong></p>
        <p>That is the part of automation I think employers are underpricing. The easy cases did two jobs. They earned money today and trained someone to make a difficult decision tomorrow.</p>
      </div>
      <aside>
        <h2>My prediction</h2>
        <p>By 2036, the best way into many office jobs will be a paid stretch of handling real cases under supervision. I expect a new divide between workers allowed to make and correct decisions and those paid only to pass problems along.</p>
        <a href="#workday">Follow the billing dispute ↓</a>
      </aside>
    </div>

    <Workdays />

    <section id="pathways" className={s.chapter}>
      <p className={s.kicker}>The next twenty years</p>
      <h2>Who will pay for practice?</h2>
      <div className={s.prose}>
        <p>Imagine a team of ten. Two people usually leave each year. If the team can now finish the same work with nine people, it may hire just one replacement. Hiring falls by half. Headcount falls by a tenth. Nobody needs to be laid off.</p>
        <p>That team has also lost half of its usual intake of future senior staff. The hiring manager saves money today. The manager looking for an experienced colleague in five years inherits the problem. Here is how I think that plays out.</p>
      </div>
      <ol className={s.era}>
        <li><b>2031</b><div><h3>Fewer small assignments</h3>
          <p>A manager can give routine work to a tool before rewriting an entire job. I expect the first sign to be an unfilled vacancy on a billing desk and a higher bar for a junior developer. A paid electrical apprentice will still have a path into the trade because a crew has to train the next person who can lead a job on site.</p></div></li>
        <li><b>2036</b><div><h3>The cost of a missing class of trainees</h3>
          <p>A few years of thinner intake will leave some employers competing for the same experienced reviewers. Firms with expensive mistakes to avoid will have a reason to pay beginners to practice. I expect insurers, hospitals and software teams to keep libraries of past errors, ask trainees to decide before seeing the AI answer and track how often they change their minds for the right reason.</p></div></li>
        <li><b>2046</b><div><h3>A career can follow a problem across job titles</h3>
          <p>A worker may go from handling fare appeals to designing tests for the payment system, then to supervising how several operators resolve disputes. The continuity is knowing what goes wrong for a rider. That knowledge will pay best where the worker has authority to fix it. If employers keep that authority in a small central office, local work may become less skilled and worse paid.</p></div></li>
      </ol>
      <div className={s.prose}>
        <h3>The strongest case against my theory</h3>
        <p>AI could give a beginner more practice than any supervisor could afford. Imagine replaying a hundred billing disputes with immediate feedback, then handling a real case on day two. If those trainees keep their advantage when the assistant is unavailable and an unfamiliar problem arrives, I would expect entry-level hiring to recover faster. <a href="#learning">The earliest experiments give mixed clues.</a></p>
      </div>
    </section>

    <County />
    <Evidence />

    <section className={s.chapter} id="tests">
      <p className={s.kicker}>A forecast to check later</p>
      <h2>What would change my mind?</h2>
      <p className={s.lead}>I have more confidence in the direction of these changes over five years than in the size of any estimate in 2046. These are the tests I would use, even if the story still sounds persuasive.</p>
      <ol className={s.tests}>
        <li><b>2031 · The first job</b><p>In U.S. software and customer support teams adopting AI, I predict the share of new hires with under two years of experience will fall more than in similar late-adopting teams. Compare payroll hires in 2026 and 2031 at firms of similar size and industry with similar earlier trends. Flat or rising relative entry shares in both fields would weaken my central claim. Age and job ads alone cannot settle it.</p></li>
        <li><b>2036 · The training bet</b><p>I predict that, among new hires with the same AI tools, protected time deciding real cases with feedback will cut serious unaided errors by at least 15% relative to ordinary onboarding after a year. Test this by randomly assigning teams to the two approaches and having independent reviewers score unfamiliar cases. A smaller effect misses my target.</p></li>
        <li><b>2046 · The local mix</b><p>I predict at least two Allegheny County residents in healthcare occupations for every one in office support. Check the 2042–46 five-year ACS with comparable occupation definitions. A ratio below two misses the forecast even if healthcare grows.</p></li>
      </ol>
      <p>For the national numbers, compare actual BLS employment in each target year against the 2025 base using the same occupation definitions. Give each of the four occupations equal weight. If my average absolute error is larger than simply assuming 100 jobs throughout, the unchanged-employment guess wins.</p>
      <p className={s.note}>Forecast dated December 12, 2026. The targets above are my judgments. These are proposed tests and no employer trial is underway here.</p>
      <div className={s.actions}><a href="/work-in-2046/jobsdata-work-2046.pdf" download>All 16 shifts (PDF)</a><a href="/work-in-2046/forecast.csv" download>Download the forecast numbers</a>
        <a href="/work-in-2046/reading-index.csv" download>Download the reading index</a>
        <a href="#workday">Back to the workdays ↑</a></div>
    </section>
  </article>;
}
