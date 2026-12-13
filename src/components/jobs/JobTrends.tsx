import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { mayCpi } from "@/lib/job-prices";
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
          <summary>Sources and calculations</summary>
          <p>The Bureau of Labor Statistics (BLS) surveys employers about jobs and pay. The two estimates cover different samples of employees. Changes in the mix of jobs or employers can affect the comparison.</p>
          {trend.roles.some(r => r.wage2022 != null && r.wage2025 != null) && <p>
            To compare purchasing power, we multiply 2022 pay by the ratio of the{" "}
            <a href={mayCpi[2025].release}>May 2025 index ({mayCpi[2025].index})</a> to the{" "}
            <a href={mayCpi[2022].release}>May 2022 index ({mayCpi[2022].index})</a>. We use the U.S. city average for all items (CPI-U, before seasonal adjustment).
          </p>}
          <p>The forecast includes self-employment and covers all causes of change. Openings include replacements for workers who retire or change careers. Hires count people who started work.</p>
          {trend.roles.length > 1 && <p>The full profile combines {trend.roles.length} occupations. JobsData adds the published job changes and divides by total 2025 jobs. Rounding can cause small differences.</p>}
          <div className={s.links}>
            <a href={trendSources.survey2022}>2022 survey (ZIP)</a>
            <a href={trendSources.survey2025}>2025 survey (ZIP)</a>
            <a href="https://www.bls.gov/oes/oes_ques.htm#qf1">Survey limits</a>
            <a href={trendSources.table}>BLS projections</a>
          </div>
        </details>
      </> : <p>The U.S. civilian jobs survey doesn’t cover military service. <a href="https://www.bls.gov/ooh/military/military-careers.htm">See military careers</a>.</p>}
      <nav className={s.links} aria-label="U.S. job market">
        <a href="/growth#hiring">Actual U.S. hires</a>
        <a href="/growth#firms">New businesses</a>
        <a href="/predictions/labor-market-watch#industry-ai">Hiring and layoffs by industry <ArrowRightIcon size={14} weight="bold" aria-hidden="true" className="inline-block align-[-0.12em]" /></a>
      </nav>
    </section>
  );
}
