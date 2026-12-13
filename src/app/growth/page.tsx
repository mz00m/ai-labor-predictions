import type { Metadata } from "next";
import Link from "next/link";
import JobsAndHiring from "@/components/growth/JobsAndHiring";
import GrossFlows from "@/components/growth/GrossFlows";
import NewFirms from "@/components/growth/NewFirms";
import { gustoStudy, nyFedStudy, rampStudy } from "@/lib/job-flows-us";
import s from "./growth.module.css";

export const metadata: Metadata = {
  title: "Job gains, hiring and new firms",
  description: "See where U.S. employers added jobs, who hired and how many jobs new firms created. Compare industries and see what researchers learned about AI.",
  alternates: { canonical: "/growth" },
};

export default function Growth() {
  return (
    <article className={s.page}>
      <header className={s.head}>
        <Link href="/predictions">← Research charts</Link>
        <h1 className="publication-title">Job gains, hiring and new firms</h1>
        <p>When a café replaces a cook, that’s one hire. When it adds a second cook, that’s also a new job.</p>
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
        <h2>Where does AI fit in?</h2>
        <p>Jobs change for many reasons. Three studies looked at what happened at firms using AI.</p>
        <div className={s.columns}>
          <div>
            <h3>Jobs</h3>
            <p>Among companies that spent the most on AI per worker, staffing was <strong>{rampStudy.total}% higher</strong> on average in the first two years than at similar firms that adopted AI later.</p>
            <a href={rampStudy.url}>Ramp and Revelio Labs</a>
          </div>
          <div>
            <h3>Hiring</h3>
            <p>In a New York Fed survey, <strong>{nyFedStudy.more}% hired more</strong> people because of AI and <strong>{nyFedStudy.fewer}% hired fewer</strong>. These were service firms using AI in New York and northern New Jersey.</p>
            <a href={nyFedStudy.url}>New York Fed</a>
          </div>
          <div>
            <h3>New firms</h3>
            <p><strong>{gustoStudy.usedAI}% of founders</strong> in Gusto’s survey said AI helped them start their business in 2025. They used it to develop ideas and handle paperwork.</p>
            <a href={gustoStudy.url}>Gusto’s founder survey</a>
          </div>
        </div>
        <details>
          <summary>How much growth came from AI?</summary>
          <p>We don’t have a national count. Ramp and Revelio studied {rampStudy.firms.toLocaleString("en-US")} U.S. companies. The {rampStudy.high.toLocaleString("en-US")} heavy spenders were already growing faster before adopting AI. Firms that spent less showed no clear gain.</p>
          <p>The New York Fed asked about hiring decisions in August 2026. Gusto surveyed {gustoStudy.surveyed.toLocaleString("en-US")} founders. We don’t know how many would have started a business without AI.</p>
        </details>
      </section>
      <footer className={s.more}>
        <h2>Where to look next</h2>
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
