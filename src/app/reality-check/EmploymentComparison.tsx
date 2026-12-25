"use client";

import { useState } from "react";
import type { comparisons } from "@/lib/reality-check";
import s from "./reality.module.css";

function signed(n: number, decimals = 1) {
  return (n < 0 ? "−" : n > 0 ? "+" : "") + Math.abs(n).toFixed(decimals);
}

export default function EmploymentComparison({ groups }: { groups: typeof comparisons }) {
  const [age, setAge] = useState("22–29");
  const [selected, select] = useState(0);
  const rows = groups.filter(g => g.age === age)
    .sort((a, b) => b.sex.localeCompare(a.sex) || Number(a.bachelors) - Number(b.bachelors));
  const row = rows[selected];
  const group = (r: typeof row) => r.sex + (r.bachelors ? " with a bachelor’s or higher" : " without a bachelor’s");
  const outside = row.participationContributionPP;
  const unemployed = row.unemploymentContributionPP;
  const lead = outside < 0 ? "rose" : "fell";

  return <section id="compare" aria-labelledby="comparison-title" className={s.compare}>
    <div className={s.barHead}>
      <div>
        <h2 id="comparison-title">Who gained ground?</h2>
        <p>Share employed in 2019 and in the 12 months ending November 2026</p>
      </div>
      <div role="group" aria-label="Age group" className={s.switch}>
        {["22–29", "30–54"].map(a => <button key={a} type="button"
          aria-pressed={a === age} onClick={() => setAge(a)}>Ages {a}</button>)}
      </div>
    </div>
    <div className={s.figure}>
      <figure>
        <figcaption>Change in employment rate <span>Percentage points</span></figcaption>
        <div className={s.rows} role="group" aria-label={"Employment change, ages " + age}>
          {rows.map((g, i) => {
            const n = g.employmentChangePP;
            const negative = n < 0;
            return <button key={i} onClick={() => select(i)} aria-pressed={selected === i}
              aria-controls="breakdown" className={s.row} type="button">
              <span className={s.legend}>
                <b>{group(g)}</b>
                <span>{g["2019"].employed.toFixed(1)}% <span aria-hidden="true">→</span><span className="sr-only"> to </span> {g.throughNov2026.employed.toFixed(1)}%</span>
              </span>
              <span className={s.track} aria-hidden="true">
                <span className={negative ? s.down : s.up} style={{width: Math.abs(n) * 20 + "%"}} />
              </span>
              <strong className={negative ? s.loss : s.gain}>{signed(n)}<span className="sr-only"> percentage points</span></strong>
            </button>;
          })}
        </div>
        <p className={s.hint}>Select a group to see how its rate changed. All four bars use the same scale.</p>
      </figure>
      <aside id="breakdown" aria-live="polite" aria-atomic="true" className={s.breakdown}>
        <p className={s.kicker}>Ages {age} · Behind the change</p>
        <h3>{group(row)}</h3>
        <p>The share outside the labor force {lead} by {Math.abs(outside).toFixed(2)} percentage points. The share unemployed {unemployed < 0 ? "rose" : "fell"} by {Math.abs(unemployed).toFixed(2)} points.</p>
        <dl>
          <div><dt>Participation contribution</dt><dd>{signed(outside, 2)}</dd></div>
          <div><dt>Unemployment contribution</dt><dd>{signed(unemployed, 2)}</dd></div>
          <div><dt>Total change in points</dt><dd>{signed(row.employmentChangePP, 2)}</dd></div>
        </dl>
        <p className={s.note}>We count everyone in the group. Rounding can affect the sum.</p>
      </aside>
    </div>
  </section>;
}
