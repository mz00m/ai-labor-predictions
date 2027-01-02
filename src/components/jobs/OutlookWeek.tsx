"use client";

import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react/dist/ssr/ArrowCounterClockwise";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { useState } from "react";
import type { JobOutlook } from "@/lib/job-outlook";
import s from "./Outlook.module.css";

const choices = {
  slow: "Slow progress",
  central: "Baseline",
  fast: "Fast progress",
  delayed: "Fast tools, slow adoption",
};

function hours(n: number) {
  if (n > 0 && n < .05) return "<0.1 h";
  return Number(n.toFixed(1)) + " h";
}

export default function OutlookWeek({ model }: { model: JobOutlook }) {
  const { week, scenarios, example } = model;
  const [digital, setDigital] = useState(week.digital);
  const [physical, setPhysical] = useState(week.physical);
  const [pace, setPace] = useState("central");
  const [selected, setSelected] = useState(0);
  const scenario = scenarios.find(row => row.name === pace)!;
  const rows = scenario.points.map(p => ({
    year: p.year,
    software: digital * p.digital,
    robots: physical * p.physical,
    total: digital * p.digital + physical * p.physical,
  }));
  const current = rows[selected];
  const changed = digital !== week.digital || physical !== week.physical;
  const exampleName = week.basis === "field" ? week.title + " group" : week.title;
  const link = "/work-in-2046?pace=" + pace + "&at=" + current.year;
  const max = 40;
  return (
    <section id="outlook" aria-labelledby="outlook-title" className={s.section}>
      <h2 id="outlook-title">How could your week change?</h2>
      <p id="outlook-assumptions" className={s.intro}>Explore a 40-hour example week. Time savings are based on assumed task hours, not measured or guaranteed.</p>
      <div className={s.spread}>
        <div>
          <label className={s.pace}>
            Scenario
            <select value={pace} onChange={e => setPace(e.target.value)}>
              {scenarios.map(p => <option key={p.name} value={p.name}>{choices[p.name]}</option>)}
            </select>
          </label>
          <p className={s.note}>{changed ? "Your example week" : "Sample week · " + exampleName}</p>
          <div className={s.rows} role="group" aria-label="Choose a year to see an example" aria-describedby="outlook-assumptions">
            {rows.map(({year, total, software, robots}, i) => (
              <button type="button" key={year} onClick={() => setSelected(i)} aria-pressed={i === selected}>
                <span>{year}</span>
                <span className={s.track} aria-hidden="true">
                  <span style={{width: software / max * 100 + "%"}}/>
                  <span style={{width: robots / max * 100 + "%"}}/>
                </span>
                <strong>{hours(total)}<span className="sr-only"> saved per week</span></strong>
              </button>
            ))}
          </div>
          <div className={s.key} aria-live="polite">
            <b>{current.year}</b>
            <span>Software {hours(current.software)}</span>
            <span>Robots {hours(current.robots)}</span>
          </div>
          <p className={s.note}>Totals use unrounded figures.</p>
        </div>
        <div className={s.story} aria-live="polite">
          <h3>One example in {current.year}</h3>
          <p>{example.stages[current.year]}</p>
          <h3>What to practice now</h3>
          <p>{example.practice}</p>
          {week.role && <a href={link + "&job=" + week.role + "&year=" + current.year + "#workday"}>See a sample shift in {current.year} <ArrowRightIcon size={14} weight="bold" aria-hidden="true" className="inline-block align-[-0.12em]" /></a>}
        </div>
      </div>
      <details>
        <summary>Adjust your week</summary>
        <p>How many hours of your current work could eventually go to software or robots? Count each hour once.</p>
        <div className={s.inputs}>
          <label>Computer work <strong>{hours(digital)}</strong>
            <input type="range" min="0" max={+(40 - physical).toFixed(1)} step=".1" value={digital}
              aria-label="Weekly hours software could handle" aria-valuetext={hours(digital)}
              onChange={e => setDigital(+e.target.value)}/>
          </label>
          <label>Physical work <strong>{hours(physical)}</strong>
            <input type="range" min="0" max={+(40 - digital).toFixed(1)} step=".1" value={physical}
              aria-label="Weekly hours robots could handle" aria-valuetext={hours(physical)}
              onChange={e => setPhysical(+e.target.value)}/>
          </label>
        </div>
        <button type="button" onClick={() => {
          setDigital(week.digital); setPhysical(week.physical); setPace("central"); setSelected(0);
        }}>
          <ArrowCounterClockwiseIcon size={16} aria-hidden="true" className="inline-block align-[-0.15em] mr-1" />
          Reset example
        </button>
      </details>
      <details>
        <summary>How we estimate time saved</summary>
        <p>{week.basis === "field"
          ? "The starting week uses the broader " + week.title + " group. We don’t have a separate time estimate for this job."
          : week.basis === "story"
            ? "We start with the " + week.title + " example from Work in 2046."
            : week.basis === "task"
              ? "We start with the " + week.title + " example in the task explorer and apply the same rules as the national forecast."
              : "We lack time estimates for this job. Try a hypothetical week with four hours of routine paperwork."}</p>
        <p>In 2026, we start with {hours(week.digital)} of computer work and {hours(week.physical)} of physical work that machines might eventually do. These are assumptions. You can change them above.</p>
        <p>We estimate what machines could do, then how often employers would use them. We allow {scenario.checks}% of the time they take over for checking and corrections.</p>
        <p>The bars show extra time saved since 2026. Employers might take on more work or cut hours. The examples illustrate possible changes at work.</p>
        <a href={link + "#math"}>Forecast assumptions and sources</a>
      </details>
    </section>
  );
}
