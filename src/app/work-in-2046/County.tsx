"use client";

import { useState } from "react";
import { change, number, paceLabel, paces, saving, years, type Pace, type Year } from "./model";
import { countyMix, residentBase, residentMoe } from "./countyModel";
import s from "./county.module.css";

const story: Record<Year, string> = {
  2031: "I expect hospitals to automate more appointment reminders and send robots to deliver supplies. Nurses would still decide when a patient needs more help.",
  2036: "I expect robots to pack a wider range of orders and carry materials across construction sites. Workers would spend more time fixing problems, such as a part that doesn’t fit.",
  2046: "I expect robots to unload mixed packages with little help. In a hospital, a robot could help lift a patient, but a nurse would still decide when it’s safe.",
};

const rounded = (count: number) => number(Math.round(count / 100) * 100);
const hours = (value: number) => value < 1 ? "less than an hour" : value < 1.5 ? "about an hour" : "about " + number(value) + " hours";

export default function County({ onClose }: { onClose: () => void }) {
  const [pace, setPace] = useState<Pace>("central");
  const [year, setYear] = useState<Year>(2046);
  const [scale, setScale] = useState(0);
  const total = Math.round(residentBase * (100 + scale) / 100);
  const scenarios = {
    slow: countyMix(year, total, "slow"),
    central: countyMix(year, total, "central"),
    fast: countyMix(year, total, "fast"),
  };
  const mix = scenarios[pace];
  const healthcare = mix.find(g => g.codes.includes("healthcare"))!;
  const office = mix.find(g => g.codes.includes("office-and-administrative-support"))!;
  return <div className={s.outlook}>
    <h2>Allegheny County, Pennsylvania</h2>
    <p>I expect a bigger share of residents to work in healthcare and a smaller share to schedule appointments or file paperwork. The county gained about 24,500 people aged 65 or older from 2020 to 2025, even as its total population fell.</p>
    <p className={s.note}>A scenario by ChatGPT for JobsData · December 2026. This counts workers who live in the county, including those who commute elsewhere.</p>

    <div className={s.controls}>
      <div role="group" aria-label="County year" className={s.segment}>
        {years.map(y => <button key={y} type="button" aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>)}
      </div>
      <strong>How fast will AI improve and spread?</strong>
      <div role="group" aria-label="County scenario" className={s.segment}>
        {paces.map(p => <button key={p} type="button" aria-pressed={pace === p} onClick={() => setPace(p)}>{paceLabel[p]}</button>)}
      </div>
      <label>Employed residents
        <select value={scale} onChange={e => setScale(Number(e.target.value))}>
          <option value="-10">10% fewer</option>
          <option value="0">Same total</option>
          <option value="10">10% more</option>
        </select>
      </label>
    </div>
    <div className={s.result} aria-live="polite" aria-atomic="true">
      <strong>{year} · {number(total)} working residents</strong>
      <p>Out of every 100 workers, about <strong>{number(healthcare.after)} would work in healthcare</strong> and <strong>{number(office.after)} in office support</strong>. In 2020–24 those numbers were {number(healthcare.before)} and {number(office.before)}.</p>
    </div>
    <p>{story[year]}</p>

    <h3>Share of workers in each field</h3>
    <p className={s.note}>Choose a group to see worker counts and the reasons for the change. Adjusting the workforce size changes the counts but keeps the shares the same.</p>
    <div className={s.legend}>
      <span><i />Census 2020–24</span><span><i />{year} · {paceLabel[pace]}</span>
    </div>
    <div className={s.groups}>
      {mix.map(g => <details key={g.label}>
        <summary>
          <span className={s.name}>{g.label}</span>
          <span className={s.diff}>{change(g.after - g.before, 1)} <small><span className="sr-only">percentage </span>points</small></span>
          <span className={s.pair}>
            {[g.before, g.after].map((v, i) => <span key={i}><i aria-hidden="true" style={{ width: v * 4 + "%" }} />
              <span><span className="sr-only">{i ? year : "Census"} share </span>{v.toFixed(1)}%</span>
            </span>)}
          </span>
        </summary>
        <div>
          <p>The Census estimated <b>{number(g.base)}</b> residents in this group. The {year} estimate is about <b>{rounded(g.count)}</b>.</p>
          <p>{g.why}</p>
          <p className={s.note}>For work that took 100 hours in 2026, I estimate software would save {hours(saving(g.digital, "software", year, pace))}{g.physical > 0 && <> and robots would save {hours(saving(g.physical, "robots", year, pace))}</>} by {year}.</p>
        </div>
      </details>)}
    </div>

    <h3>How much does the speed of AI matter?</h3>
    <p>Compare two fields in {year}. Each row assumes {number(total)} working residents.</p>
    <table>
      <caption className="sr-only">Working residents by scenario, rounded to hundreds</caption>
      <thead><tr><th scope="col">Scenario</th><th scope="col">Trades, production &amp; transport</th><th scope="col">Healthcare</th></tr></thead>
      <tbody>{paces.map(speed => {
        const rows = scenarios[speed];
        return <tr key={speed} className={pace === speed ? s.selected : undefined}>
          <th scope="row">{paceLabel[speed]}{pace === speed && <span className="sr-only"> selected</span>}</th>
          <td>{rounded(rows.find(g => g.codes.includes("production"))!.count)}</td>
          <td>{rounded(rows.find(g => g.codes.includes("healthcare"))!.count)}</td>
        </tr>;
      })}</tbody>
    </table>
    <p className={s.note}>With a fixed total, a field can gain workers when another field automates faster. These estimates can’t tell us how many people will lose a job.</p>

    <details className={s.more}>
      <summary>Would a switch to healthcare pay more?</summary>
      <p>In 2025, office and administrative workers in Allegheny County earned an average of $49,500. Healthcare support workers averaged $36,920. That’s about $12,600 less a year.</p>
      <p>Nurses belong to a different group. Healthcare practitioners and technical workers averaged $105,670. These are averages across several occupations.</p>
    </details>
    <details className={s.more}>
      <summary>How I estimated the local job mix</summary>
      <p>I grouped occupations into nine fields using the Census counts. For 2031, I checked the direction of change against Pennsylvania’s 2032 outlook. I assumed continued growth in care and fewer routine office jobs.</p>
      <p>Each group starts with a weight of 100. For 2046 I chose 124 for healthcare and 72 for office support. These weights include my middle forecast for automation. For the faster and slower cases, I used the national estimates of what AI and robots can do and how widely employers use them. I adjusted each weight by how much human time the work would still take compared with the middle forecast.</p>
      <p>I multiplied each group’s Census count by its weight, divided by the total of all nine results and applied that share to the workforce size you chose. The workforce options show what happens if the total changes. A hospital closure, new employers or migration could change the outcome.</p>
      <p>The <a href="https://data.census.gov/table/ACSDT5Y2024.C24010?g=050XX00US42003">Census survey</a> estimates {number(residentBase)} employed civilians age 16 or older in 2020–24. Its 90% margin of error (±{number(residentMoe)}) applies only to that count. I rounded future counts to hundreds and calculated changes before rounding the percentages.</p>
    </details>
    <details className={s.more}>
      <summary>Local sources and job openings</summary>
      <p>The <a href="https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/counties/asrh/cc-est2025-agesex-42.csv">Census population estimates</a> show that the share of county residents aged 65 or older rose from 19.5% in July 2020 to 21.9% in July 2025.</p>
      <p><a href="https://www.pa.gov/content/dam/copapwp-pagov/en/dli/documents/cwia/products/projections/occupational/wda/trwda_ltop.pdf">Pennsylvania projects</a> that office support jobs at county workplaces will fall from 93,960 in 2022 to 89,270 in 2032. Employers still expect to fill 9,977 openings a year as people retire or change careers. These workplace counts include people who commute into the county.</p>
      <p>Wages come from page 2 of the December 2026 <a href="https://www.pa.gov/content/dam/copapwp-pagov/en/dli/documents/cwia/products/county-profiles/allegheny%20county.pdf">county profile</a>. The state updates this file.</p>
    </details>
    <button className={s.close} type="button" onClick={onClose}>Close local forecast ↑</button>
  </div>;
}
