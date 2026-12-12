import { entryGap, entryByOccupation, hiringByFunction, ukReport } from "./career-ladder";
import styles from "./CareerLadder.module.css";

function signed(value: number, precision = 0) {
  return (value < 0 ? "−" : value > 0 ? "+" : "") + Math.abs(value).toFixed(precision);
}

export default function CareerLadder() {
  return (
    <section id="career-ladder" aria-labelledby="ladder-title" className={styles.ladder}>
      <h2 id="ladder-title" className="text-2xl font-bold">Where did entry-level hiring fall faster?</h2>
      <p>
        In UK engineering, entry-level hiring fell 9 percentage points more than senior hiring.
        In sales, the gap was just as large in the other direction.
      </p>

      <table className={styles.chart}>
        <caption>
          Change in the UK LinkedIn hiring rate · April 2026 vs. April 2025
          <span>Seasonally adjusted three-month averages. The gap is entry-level change minus senior change in percentage points.</span>
        </caption>
        <thead>
          <tr>
            <th scope="col">Function</th>
            <th scope="col">Entry<span className={styles.long}>-level</span></th>
            <th scope="col">Senior</th>
            <th scope="col">Gap (pts)</th>
          </tr>
        </thead>
        <tbody>
          {hiringByFunction.map(({ name, entry, senior }) => {
            const { points, left, width } = entryGap(entry, senior);
            return (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{signed(entry)}%</td>
                <td>{signed(senior)}%</td>
                <td>
                  <div className={styles.gap}>
                    <div className={styles.track} aria-hidden="true">
                      <span style={{ left, width }} />
                    </div>
                    <strong>{signed(points)}</strong>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={styles.note}>
        Entry-level workers can be any age, and LinkedIn coverage varies by occupation.
        These comparisons can’t isolate AI’s role in the wider UK slowdown.
        {" "}<a href={ukReport}>UK AI &amp; the Future of Work Unit and LinkedIn, figures 1–3</a>
      </p>

      <details className={styles.breakdown}>
        <summary>See entry-level hiring for 18 individual occupations</summary>
        <p className={styles.note}>
          Hiring fell in 30 of the 38 occupations that met LinkedIn’s reporting threshold.
          Figure 2 shows the 10 steepest declines and all 8 increases. It gives no senior
          comparison for these occupations.
        </p>
        <dl>
          {entryByOccupation.map(([name, change]) => (
            <div key={name}><dt>{name}</dt><dd>{signed(change, 1)}%</dd></div>
          ))}
        </dl>
      </details>

      <aside className={styles.contrast}>
        <h3 className="font-bold">What changes when we count departures?</h3>
        <p>
          In Brazil, formal hires of 22–25-year-olds fell 11.5% in the most AI-exposed occupations
          and rose 7.6% in the least exposed, comparing the years ending October 2022 and October
          2026. Differences in departures accounted for 69% of this gap. Within the
          most exposed group, nearly all the decline came from weaker net hiring (hires minus departures).
        </p>
        <p>
          The <a href="https://doi.org/10.5281/zenodo.25044934">December 2026 preprint by Cunha</a>{" "}
          found no clear evidence of a larger gap than for ages 31–49. Accounting for how easily jobs
          could be done remotely more than halved the estimated gap for ages 22–25.
        </p>
      </aside>
    </section>
  );
}
