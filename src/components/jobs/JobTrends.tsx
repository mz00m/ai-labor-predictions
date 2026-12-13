import { jobTrend, trendSources } from "@/lib/job-trends";
import JobTrendsChart from "./JobTrendsChart";
import s from "./JobTrends.module.css";

export default function JobTrends({ slug }: { slug: string }) {
  const trend = jobTrend(slug);
  return (
    <section id="trends" className={s.section} aria-labelledby="trends-title">
      <h2 id="trends-title">U.S. jobs and pay</h2>
      {trend ? <>
        <JobTrendsChart key={slug} roles={trend.roles} />
        <details>
          <summary>What do these numbers count?</summary>
          <p>Each bar draws on three years of employer surveys. BLS cautions that changes in who responds can affect comparisons. The bars can’t tell us how many people lost jobs to AI.</p>
          <p>The forecast counts self-employed people too. It covers all causes of change. A job can open when someone retires or switches careers.</p>
          {trend.roles.length > 1 && <p>The full profile combines {trend.roles.length} occupations. JobsData adds the published job counts and openings, then calculates the overall percent change. Rounding can cause small differences.</p>}
          <div className={s.links}>
            <a href={trendSources.survey2022}>2022 survey (ZIP)</a>
            <a href={trendSources.survey2025}>2025 survey (ZIP)</a>
            <a href="https://www.bls.gov/oes/oes_ques.htm#qf1">Survey limits</a>
            <a href={trendSources.table}>BLS projections</a>
          </div>
        </details>
        <div className={s.links}><a href="/predictions/labor-market-watch#industry-ai">See hiring and layoffs by industry →</a></div>
      </> : <p>The U.S. civilian jobs survey doesn’t cover military service. <a href="https://www.bls.gov/ooh/military/military-careers.htm">See military careers</a>.</p>}
    </section>
  );
}
