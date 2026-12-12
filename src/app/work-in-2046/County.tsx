"use client";

import { useState } from "react";
import { change, countyMix, number, residentBase, residentMoe, years, type Year } from "./model";
import s from "./feature.module.css";

const story: Record<Year,string> = {
  2031: "Billing and scheduling teams let some vacancies lapse. Hospitals still hire, especially for hands-on care. I expect the first change a new graduate notices to be the job description. A scheduler is increasingly expected to resolve a denied appointment.",
  2036: "I expect more workers to move between employers without changing industries. One person who used to answer a hospital phone may handle appeals for several clinics. Another may move into paid patient support, with a new training requirement and potentially lower wages.",
  2046: "I expect healthcare to become the county’s second-largest group in this breakdown. A resident is more than twice as likely to work in healthcare as in office support. A hospital can employ fewer people behind a desk while caring for more people at home.",
};

export default function County() {
  const [year, setYear] = useState<Year>(2046);
  const [scale, setScale] = useState(0);
  const total = Math.round(residentBase * (100 + scale) / 100);
  const mix = countyMix(year,total);
  const healthcare = mix.find(g=>g.codes.includes("healthcare"))!;
  const office = mix.find(g=>g.codes.includes("office-and-administrative-support"))!;
  return <section className={s.chapter} id="allegheny">
    <p className={s.kicker}>Allegheny County, Pennsylvania</p>
    <h2>What if the hospital grows while its billing office shrinks?</h2>
    <p className={s.lead}>In 2020–24 about 12 of every 100 employed residents worked in healthcare and 10 in office support. By 2046, I expect those shares to be closer to 15 and 7.</p>
    <p>One reason is age. Between July 2020 and July 2025, the county added about 24,500 residents aged 65 or older even as its total population fell. More families will need care. Whether employers can pay for enough staff is the harder question. <a href="#local-sources">Local sources ↓</a></p>
    <div className={s.localControls}>
      <div role="group" aria-label="County year" className={s.segment}>
        {years.map(y=><button key={y} type="button" aria-pressed={year===y} onClick={()=>setYear(y)}>{y}</button>)}
      </div>
      <label>Employed residents
        <select value={scale} onChange={e=>setScale(Number(e.target.value))}>
          <option value="-10">10% fewer</option>
          <option value="0">Same total</option>
          <option value="10">10% more</option>
        </select>
      </label>
    </div>
    <div className={s.localText} aria-live="polite">
      <p><strong>{year} · </strong>{story[year]}</p>
      <p>With {number(total)} employed residents, that would put about <strong>{number(Math.round(healthcare.count/100)*100)} in healthcare</strong> and <strong>{number(Math.round(office.count/100)*100)} in office support</strong>.</p>
    </div>
    <p className={s.note}>Each pair shows the share of all employed residents. Select a group for the headcount and the reasoning. Changing the total changes the counts while holding shares fixed.</p>
    <div className={s.legend}>
      <span><i />Census 2020–24</span><span><i />My {year} scenario</span>
    </div>
    <div className={s.localRows}>
      {mix.map(g => <details key={g.label}>
        <summary>
          <span className={s.groupName}>{g.label}</span>
          <span className={s.pair}>
            {[g.before,g.after].map((v,i)=><span key={i}><i aria-hidden="true" style={{width:v*4+"%"}} />
              <span><span className="sr-only">{i ? year : "Census"} share </span>{v.toFixed(1)}%</span>
            </span>)}
          </span>
          <span className={s.diff}>{change(g.after-g.before,1)} <small>points</small></span>
        </summary>
        <div><p><b>{number(g.base)}</b> residents in the Census estimate. About <b>{number(Math.round(g.count/100)*100)}</b> under this scenario.</p>
          <p>{g.why}</p>
          <p className={s.note}>My assumed relative weight is {g.factors[years.indexOf(year)]} for {year}, with 100 as the starting weight for each group. <a href="#math">How I translate weights into shares</a></p>
        </div>
      </details>)}
    </div>
    <p className={s.note}>The Census estimates {number(residentBase)} employed civilian residents age 16 or older, with a 90% margin of ±{number(residentMoe)} people. That margin applies to the baseline count alone. Residents can commute outside the county. Shares and counts round independently.</p>
    <aside className={s.pay}>
      <h3>A growing field can mean a pay cut</h3>
      <p>In 2025, office and administrative jobs in Allegheny County paid an average of $49,500. Healthcare support jobs averaged $36,920. Practitioners and technical staff averaged $105,670. Those are broad workplace averages. Moving from a scheduling desk to a support role could mean lower pay, and qualifying as a nurse takes time and money.</p>
      <p>My local policy bet is that an employer offering a paid route from support work through nursing school will fill more hard-to-staff shifts than one offering a short AI course alone.</p>
    </aside>
    <p><a href="/map?view=county&id=42003">Look up a job in Allegheny County ↗</a>{" · "}<a href="/map?view=county&id=42003&metric=jobLoss">See actual local job gains and losses ↗</a></p>
  </section>;
}
