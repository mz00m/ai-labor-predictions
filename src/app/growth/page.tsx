import { pageMetadata } from "@/lib/share-pages";
import Link from "next/link";
import JobsAndHiring from "@/components/growth/JobsAndHiring";
import GrossFlows from "@/components/growth/GrossFlows";
import NewFirms from "@/components/growth/NewFirms";
import { gustoStudy, nyFedStudy, rampStudy } from "@/lib/job-flows-us";
import s from "./growth.module.css";

export const metadata = pageMetadata("/growth");

export default function Growth() {
  return (
    <article className={s.page}>
      <header className={s.head}>
        <Link href="/predictions">← Research charts</Link>
        <h1 className="publication-title">Job gains, hiring and new firms</h1>
        <p>Hiring includes replacements. Job growth measures the net change in payroll jobs.</p>
        <nav aria-label="Jobs and growth">
          <a href="#jobs">Job growth</a>
          <a href="#hiring">Hiring</a>
          <a href="#firms">New firms</a>
          <a href="#gains">Gains and losses</a>
          <a href="#ai">AI’s role</a>
        </nav>
      </header>
      <JobsAndHiring />
      <NewFirms />
      <GrossFlows />
      <section id="ai" className={s.research}>
        <h2>How does AI use relate to hiring and growth?</h2>
        <p>These studies cover different groups of employers. None can tell us how many U.S. jobs AI created.</p>
        <div className={s.columns}>
          <div>
            <h3>Jobs</h3>
            <p>Among companies that spent the most on AI per worker, staffing was <strong>{rampStudy.total}% higher</strong> on average in the first two years than at similar firms that adopted AI later.</p>
            <a href={rampStudy.url}>Ramp and Revelio Labs</a>
          </div>
          <div>
            <h3>Hiring</h3>
            <p>Among service firms using AI in New York and northern New Jersey, <strong>{nyFedStudy.more}% said they hired more</strong> people because of AI and <strong>{nyFedStudy.fewer}% hired fewer</strong>.</p>
            <a href={nyFedStudy.url}>New York Fed</a>
          </div>
          <div>
            <h3>New firms</h3>
            <p><strong>{gustoStudy.usedAI}% of founders</strong> in Gusto’s survey said AI helped them start their business in 2025. They used it to develop ideas and handle paperwork.</p>
            <a href={gustoStudy.url}>Gusto’s founder survey</a>
          </div>
        </div>
        <p><a href="https://gadlevanon.substack.com/p/ai-companies-are-skipping-the-midwest">Burning Glass Institute estimates</a> show the Midwest held 20% of U.S. white-collar jobs but just 10% of those at AI companies in provisional July 2026 career-profile data. This excludes AI roles elsewhere and does not measure net jobs created by AI.</p>
        <p><a href="https://stripe.com/blog/atlas-10-year-census">Stripe Atlas surveyed founders</a>: 39% of those who started in 2026 said they would not have started without AI, versus 12% of the 2022 cohort. Younger firms also plan fewer hires than in the 2021 survey (4.2 versus 7.5 on average). These are selected founders’ responses, not a count of new jobs.</p>
        <p>On one Chinese e-commerce platform, <a href="https://panlebarwick.github.io/papers/Yr26_AI_FirmGrowth_Final.pdf#page=38">a matched study of small businesses</a> estimated sales and order increases of about 52% and 47% on transformed outcome scales after AI adoption. It did not measure net job creation.</p>
        <details>
          <summary>How much growth came from AI?</summary>
          <p>Ramp and Revelio studied {rampStudy.firms.toLocaleString("en-US")} U.S. companies. The {rampStudy.high.toLocaleString("en-US")} heavy spenders were already growing faster before adopting AI. Firms that spent less showed no clear gain.</p>
          <p>The New York Fed asked about hiring decisions in August 2026. Gusto surveyed {gustoStudy.surveyed.toLocaleString("en-US")} founders. We don’t know how many would have started a business without AI.</p>
          <p>In a <a href="https://www.ifo.de/en/cesifo/publications/2026/working-paper/frontier-technology-frontier-markets-financing-global-ai">study of global startups</a>, firms with more AI-amenable tasks before ChatGPT subsequently had a broader range of tasks mapped from employee occupations and were slightly more likely to employ any commercial staff. The study does not observe actual AI adoption or count jobs created.</p>
          <p><a href="https://www.reveliolabs.com/blog/data-center-jobs-ai-skills-shortage">Revelio’s marketing-team analysis</a> finds average weekly active U.S. postings for data-center and mission-critical titles increased 65% and controls and automation postings increased 21% from September–mid-November 2025 to the same period in 2026, while all ads fell about 4%. These title-based groups can overlap. Ads are not hires or a measure of AI-caused jobs.</p>
        </details>
      </section>
      <footer className={s.more}>
        <h2>Related research</h2>
        <nav aria-label="Related data">
          <Link href="/jobs#growing">Growing occupations</Link>
          <Link href="/companies">Companies adding jobs</Link>
          <Link href="/predictions/labor-market-watch">Hiring and layoffs</Link>
          <Link href="/predictions/ai-business-formation">AI and startups</Link>
        </nav>
      </footer>
    </article>
  );
}
