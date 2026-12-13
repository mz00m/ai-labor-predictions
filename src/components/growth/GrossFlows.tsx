"use client";

import Link from "next/link";
import { useState } from "react";
import { bedRelease, quarters } from "@/lib/job-flows-us";
import s from "./GrossFlows.module.css";

const count = (n: number) => (1000 * n).toLocaleString("en-US");
const maximum = Math.max(...quarters.flatMap(q => [q.gains, q.losses]));

export default function GrossFlows() {
  const [index, setIndex] = useState(quarters.length - 1);
  const q = quarters[index];
  return (
    <section id="gains" aria-labelledby="flow-title" className={s.section}>
      <h2 id="flow-title">How many jobs did employers add and cut?</h2>
      <label>U.S. private sector · 3 months ending
        <select value={index} onChange={e => setIndex(+e.target.value)}>
          {quarters.map(({ end }, i) => <option key={end} value={i}>{end}</option>)}
        </select>
      </label>
      <div aria-live="polite">
        <dl>
          <div>
            <dt>Jobs gained</dt><dd>{count(q.gains)}</dd>
            <dd className={s.bar} aria-hidden="true"><i style={{width: q.gains / maximum * 100 + "%"}} /></dd>
          </div>
          <div>
            <dt>Jobs lost</dt><dd>{count(q.losses)}</dd>
            <dd className={s.bar} aria-hidden="true"><i style={{width: q.losses / maximum * 100 + "%"}} /></dd>
          </div>
        </dl>
        <p>That left <strong>{count(Math.abs(q.net))} {q.net > 0 ? "more" : "fewer"} jobs</strong> overall.</p>
      </div>
      <details>
        <summary>Where did those changes happen?</summary>
        <p>Workplaces that expanded added {count(q.expanding)} jobs. Locations that opened or reopened added {count(q.opening)}. These can include new branches of existing firms.</p>
        <p>Workplaces that shrank lost {count(q.shrinking)} jobs. Locations that closed lost {count(q.closing)}. Some employers left jobs unfilled when people quit.</p>
        <p>BLS compares payrolls three months apart and adjusts for seasonal changes. These private-sector figures arrive later than the monthly jobs report, which also covers government.</p>
      </details>
      <div className={s.links}>
        <a href={bedRelease}>BLS Business Employment Dynamics · Table 1</a>
        <Link href="/map?view=country&metric=jobGain">Map local gains and losses →</Link>
      </div>
    </section>
  );
}
