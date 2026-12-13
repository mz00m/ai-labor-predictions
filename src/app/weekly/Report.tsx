import GrowthSnapshot from "@/components/growth/GrowthSnapshot";
import Link from "next/link";
import registry from "@/data/confirmed-sources.json";
import { latestReport, weeklyDate, weeklyReports, type WeeklyReport } from "@/lib/weekly-report";
import s from "./report.module.css";

function Citation({ source }: { source: WeeklyReport["comparison"]["source"] }) {
  const { datePublished, url } = registry.sources[source.id];
  return (
    <a href={url}>{source.label} · <time dateTime={datePublished}>{weeklyDate(datePublished, true)}</time></a>
  );
}

export default function Report({ report }: { report: WeeklyReport }) {
  const { comparison } = report;
  const largest = Math.max(...comparison.values.map(([, value]) => value));
  const scale = [5, 10, 25, 50].find((limit) => limit >= largest) ?? 100;
  return (
    <article className={s.issue}>
      <header className={s.masthead}>
        <span>AI and jobs · Weekly report</span>
        <a href="#issues">Other weeks ↓</a>
      </header>
      <div className={s.dateline}>
        Week ending <time dateTime={report.date}>{weeklyDate(report.date)}</time>
      </div>
      <h1 className="publication-title">{report.headline}</h1>
      <p className={s.summary}>{report.summary}</p>
      <figure className={s.figure}>
        <figcaption>{comparison.measure}</figcaption>
        <dl>
          {comparison.values.map(([period, value]) => (
            <div key={period}>
              <dt>{period}</dt>
              <dd>
                <span className={s.track} aria-hidden="true">
                  <span style={{ width: (100 * value / scale) + "%" }} />
                </span>
                <strong>{value.toFixed(1)}%</strong>
              </dd>
            </div>
          ))}
        </dl>
        <div className={s.scale} aria-hidden="true"><span>0%</span><span>{scale}%</span></div>
        <div className={s.sources}>
          <Citation source={comparison.source} />
          {comparison.table && <a href={comparison.table.url}>{comparison.table.label}</a>}
        </div>
      </figure>
      <div className={s.stories}>
        {report.updates.map(({ title, text, source }) => (
          <section key={source.id}>
            <h2>{title}</h2>
            <p>{text}</p>
            <div className={s.sources}><Citation source={source} /></div>
          </section>
        ))}
      </div>
      {report.date === latestReport.date && <GrowthSnapshot />}
      <section className={s.watch}>
        <h2>What to watch next</h2>
        <p>{report.watch.text}</p>
        <Link href={report.watch.href}>{report.watch.label} →</Link>
      </section>
      <nav className={s.archive} id="issues" aria-labelledby="weekly-archive">
        <h2 id="weekly-archive">Weekly reports</h2>
        <ol>
          {weeklyReports.map(({ date, headline }) => (
            <li key={date}>
              <Link href={"/weekly/" + date} aria-current={report.date === date ? "page" : undefined}>
                <time dateTime={date}>{weeklyDate(date)}</time>
                <span>{headline}</span>
              </Link>
            </li>
          ))}
        </ol>
        <Link href="/learn/reading-list">See all reading picks →</Link>
      </nav>
    </article>
  );
}
