"use client";

import { useState, type ReactNode } from "react";
import { change, countyMix, number, paceLabel, paces, residentBase, residentMoe, saving, years, type Pace, type Year } from "./model";
import s from "./feature.module.css";

const story: Record<Year, string> = {
  2031: "Robots already move bins in warehouses. I expect more hospitals to use them to bring supplies to each floor, giving nurses more time with patients.",
  2036: "I expect robots to pack a wider range of orders and carry materials across busy construction sites. Crews would spend less time hauling supplies and more time fixing problems like a part that doesn’t fit.",
  2046: "I expect robots to unload and sort a truckload of mixed packages with little help. A hospital robot could help lift a patient, but a nurse would still decide when it’s safe.",
};

const rounded = (count: number) => number(Math.round(count / 100) * 100);
const hours = (value: number) => value < 1 ? "less than an hour" : value < 1.5 ? "about an hour" : "about " + number(value) + " hours";

export default function County({ pace, children }: { pace: Pace; children?: ReactNode }) {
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
  return <section className={s.chapter} id="allegheny">
    <p className={s.kicker}>Allegheny County, Pennsylvania</p>
    <h2>Which jobs will grow?</h2>
    <p className={s.lead}>I expect more people to care for patients and fewer to book appointments or file paperwork. The county gained about 24,500 residents aged 65 or older from 2020 to 2025, even as its total population fell. <a href="#local-sources">Local sources ↓</a></p>
    <p>I count people who live in Allegheny County, including those who travel elsewhere for work.</p>
    {children}
    <div className={s.localControls}>
      <div role="group" aria-label="County year" className={s.segment}>
        {years.map(y => <button key={y} type="button" aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>)}
      </div>
      <label>Employed residents
        <select value={scale} onChange={e => setScale(Number(e.target.value))}>
          <option value="-10">10% fewer</option>
          <option value="0">Same total</option>
          <option value="10">10% more</option>
        </select>
      </label>
    </div>
    <div className={s.localText} aria-live="polite">
      <p><strong>In {year}</strong>, out of every 100 working residents, about <strong>{number(healthcare.after)} would work in healthcare</strong> and <strong>{number(office.after)} in office support</strong>. In 2020–24 those numbers were {number(healthcare.before)} and {number(office.before)}.</p>
      <p>{story[year]}</p>
    </div>
    <h3>How much does the speed of AI matter?</h3>
    <p>Compare two fields in {year}. Each row assumes the county has {number(total)} working residents.</p>
    <table className={s.inputTable}>
      <caption className="sr-only">Estimated working residents by occupation and speed of AI progress in {year}, rounded to hundreds</caption>
      <thead><tr><th scope="col">AI progress</th><th scope="col">Trades, production &amp; transport</th><th scope="col">Healthcare</th></tr></thead>
      <tbody>{paces.map(speed => {
        const rows = scenarios[speed];
        return <tr key={speed} className={pace === speed ? "bg-indigo-50 font-bold text-indigo-900" : undefined}>
          <th scope="row">{paceLabel[speed]}{pace === speed && <span className="sr-only"> selected</span>}</th>
          <td>{rounded(rows.find(g => g.codes.includes("production"))!.count)}</td>
          <td>{rounded(rows.find(g => g.codes.includes("healthcare"))!.count)}</td>
        </tr>;
      })}</tbody>
    </table>
    <p className={s.note}>Trades, production and transport include warehouse workers, drivers and electricians. Because the total stays fixed, a field can gain workers when another field automates faster. These numbers can’t tell us how many people will lose a job.</p>

    <h3>Share of workers in each field</h3>
    <p className={s.note}>Choose a group to see the number of people and why I expect it to change. Changing the total workforce affects the counts and keeps these percentages the same.</p>
    <div className={s.legend}>
      <span><i />Census 2020–24</span><span><i />{year} · {paceLabel[pace]}{pace !== "central" && " AI progress"}</span>
    </div>
    <div className={s.localRows}>
      {mix.map(g => <details key={g.label}>
        <summary>
          <span className={s.groupName}>{g.label}</span>
          <span className={s.pair}>
            {[g.before, g.after].map((v, i) => <span key={i}><i aria-hidden="true" style={{ width: v * 4 + "%" }} />
              <span><span className="sr-only">{i ? year : "Census"} share </span>{v.toFixed(1)}%</span>
            </span>)}
          </span>
          <span className={s.diff}>{change(g.after - g.before, 1)} <small><span className="sr-only">percentage </span>points</small></span>
        </summary>
        <div>
          <p>The Census estimated <b>{number(g.base)}</b> residents in this group. The {year} estimate is <b>{rounded(g.count)}</b>.</p>
          <p>{g.why}</p>
          <p className={s.note}>For work that took 100 hours in 2025, I estimate software would save {hours(saving(g.digital, "software", year, pace))}{g.physical > 0 && <> and robots would save {hours(saving(g.physical, "robots", year, pace))}</>} in {year}. <a href="#math">How I calculated the shares</a></p>
        </div>
      </details>)}
    </div>
    <p className={s.note}>The Census estimates {number(residentBase)} employed civilians age 16 or older in 2020–24. The 90% margin of error (±{number(residentMoe)}) applies only to that count. I rounded future counts to hundreds and calculated changes before rounding the percentages.</p>
    <aside className={s.pay}>
      <h3>Would a switch to healthcare pay more?</h3>
      <p>It depends on the job. In 2025, office and administrative workers in Allegheny County earned an average of $49,500. Healthcare support workers averaged $36,920. That’s about $12,600 less a year.</p>
      <p>Nurses belong to a different group. Healthcare practitioners and technical workers averaged $105,670. I expect hospitals that pay employees to attend nursing school to find it easier to fill shifts.</p>
    </aside>
    <p><a href="/map?view=county&id=42003">Look up a job in Allegheny County ↗</a>{" · "}<a href="/map?view=county&id=42003&metric=jobLoss">See actual local job gains and losses ↗</a></p>
  </section>;
}
