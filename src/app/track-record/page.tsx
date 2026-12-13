import type { Metadata } from "next";
import Link from "next/link";
import { archive, comparisons, openCalls, unscored } from "@/lib/forecast-tracking";
import History from "./History";
import s from "./record.module.css";

export const metadata: Metadata = {
  title: "How close were the jobs forecasts?",
  description: "Compare federal forecasts with actual jobs in 16 U.S. industries. See which JobsData predictions we can check in 2030.",
  alternates: { canonical: "/track-record" },
};

const signed = (n: number) => (n < 0 ? "−" : "") + Math.abs(n) + "%";

export default function TrackRecord() {
  const [, [base, forecast, actual]] = comparisons[0];
  return (
    <article className={s.page}>
      <Link className={s.back} href="/predictions">← Research charts</Link>
      <h1 className="publication-title">How close were the jobs forecasts?</h1>
      <p className={s.lead}>U.S. employers added <strong>{((actual - base) / 1_000_000).toFixed(1)} million nonfarm payroll jobs</strong> from 2014 to 2024. That’s {((actual - forecast) / 1_000_000).toFixed(1)} million more than federal forecasters expected.</p>
      <nav aria-label="Forecast checks" className={s.nav}>
        <a href="#history">Check 16 industries</a>
        <a href="#jobsdata">JobsData’s predictions</a>
        <Link href="/growth">Latest job gains, hiring and new firms</Link>
      </nav>

      <History />

      <section id="jobsdata" className={s.section}>
        <h2>How is JobsData doing?</h2>
        <p>It’s too early to score our <Link href="/prediction">12 predictions</Link>. Two have a clear survey to check in 2030. The other ten need more information.</p>
        <div className={s.charts}>
          {openCalls.map(call => (
            <article key={call.id}>
              <h3>{call.label}</h3>
              <div className={s.forecast}>
                <div><b>{signed(call.baseline)}</b>Survey · {call.when}</div>
                <div><b>{signed(call.value)}</b>JobsData · {call.target}</div>
              </div>
              <details>
                <summary>What will count?</summary>
                <p>Our estimate ranges from {signed(call.range[0])} to {signed(call.range[1])}. {call.rule}</p>
                <a href={call.link}>{call.source}</a>
              </details>
            </article>
          ))}
        </div>
        <details>
          <summary>Why ten scenarios can’t get a score</summary>
          <p>Some lack a starting date. Others would require knowing which changes AI caused. We’ve kept the original estimates here.</p>
          {unscored.map(call => (
            <div className={s.scenario} key={call.id}>
              <h3>{call.label}</h3>
              <b>{signed(call.value)} by {call.target}</b>
              <small>Range of {signed(call.range[0])} to {signed(call.range[1])}</small>
              <p>{call.missing}</p>
            </div>
          ))}
        </details>
        <details>
          <summary>How we keep the original numbers</summary>
          <p>We saved the <a href={archive + "data/forecast.ts"}>December 12, 2026 version</a> of the JobsData estimates. The survey readings alongside them show where the numbers stood then.</p>
          <p>For the two survey forecasts, we’ll report the gap in percentage points after the surveys publish their final 2030 readings. If a survey changes who it counts or what it asks, we’ll leave the forecast unscored.</p>
        </details>
      </section>
    </article>
  );
}
