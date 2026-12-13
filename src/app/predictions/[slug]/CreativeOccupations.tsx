import { bar, limit, occupations, projectionSource } from "./creative-occupations";
import styles from "./CreativeOccupations.module.css";

const count = new Intl.NumberFormat("en-US");

export default function CreativeOccupations() {
  return (
    <section id="occupations" aria-labelledby="occupations-title" className={styles.section}>
      <h2 id="occupations-title">Fewer graphic design jobs, but 16,000 openings a year</h2>
      <p>
        Employers still need to replace designers who retire or change careers.
      </p>
      <figure>
        <figcaption>
          <strong>U.S. job forecasts for 2035 vs. 2025</strong>
          <span className={styles.note}>Choose a job to see openings. Forecasts include all causes of change.</span>
        </figcaption>
        <div className={styles.axis} aria-hidden="true">
          <span>Occupation</span>
          <span><span>−{limit}%</span><span>0</span><span>+{limit}%</span></span>
          <span>Change</span>
        </div>
        {occupations.map(job => (
          <details key={job.soc}>
            <summary>
              <span className={styles.label}>{job.title}</span>
              <span className={styles.track} aria-hidden="true">
                <span className={job.change < 0 ? styles.decline : styles.growth} style={bar(job.change)} />
              </span>
              <strong>{job.change < 0 ? "−" : "+"}{Math.abs(job.change).toFixed(1)}%</strong>
            </summary>
            <div className={styles.numbers}>
              <dl>
                <div><dt>2025 jobs</dt><dd>{count.format(job.jobs2025)}</dd></div>
                <div><dt>2035 forecast</dt><dd>{count.format(job.jobs2035)}</dd></div>
                <div><dt>Openings per year</dt><dd>{count.format(job.openings)}</dd></div>
              </dl>
              <a href={"https://www.bls.gov/ooh/" + job.profile}>Job duties, pay and training</a>
            </div>
          </details>
        ))}
      </figure>
      <p className={styles.note}>
        <a href={projectionSource}>Bureau of Labor Statistics, Table 1.2</a> · August 2026.
        Counts are rounded to the nearest 100. Openings are annual averages for 2025–2035.
      </p>
    </section>
  );
}
