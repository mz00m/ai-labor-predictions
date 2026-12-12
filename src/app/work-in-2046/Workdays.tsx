"use client";

import { useEffect, useState } from "react";
import { change, jobs, number, project, roles, years, type Role, type Year } from "./model";
import { clock, kinds, minutes, schedule, workers } from "./days";
import { paths } from "./pathways";
import s from "./feature.module.css";

const palette = ["#6267c3", "#c3543e", "#137969", "#d19a2c"];
const duration = (n: number) => (n >= 60 ? Math.floor(n / 60) + "h " : "") +
  (n % 60 || !n ? n % 60 + "m" : "");

function TimeBar({ label, values }: { label: string; values: number[] }) {
  return <div className={s.timeBar} aria-hidden="true">
    <b>{label}</b><span>{values.map((n, i) =>
      <i key={i} style={{ background: palette[i], width: (n / 480 * 100) + "%" }} />)}</span>
  </div>;
}

function Day({ role, year }: { role: Role; year: Year }) {
  const [baseline, setBaseline] = useState(false);
  const worker = workers[role];
  const viewing = baseline ? 2026 : year;
  const shift = schedule(role, viewing);
  const now = minutes(worker.days[2026]);
  const later = minutes(worker.days[year]);
  return (
    <div className={s.daySpread}>
      <div className={s.dayChart}>
        <p className={s.kicker}>One eight-hour shift</p>
        <h3>Where the time goes</h3>
        <p>{worker.person} · {worker.setting}</p>
        <TimeBar label="2026" values={now} />
        <TimeBar label={String(year)} values={later} />
        <table className={s.timeTable}>
          <caption className="sr-only">Time spent in each activity across the two example shifts</caption>
          <thead><tr><th>Activity</th><th>2026</th><th>{year}</th></tr></thead>
          <tbody>{kinds.map((kind,i) => <tr key={kind}>
            <th scope="row"><span className={s.dot} style={{ backgroundColor: palette[i] }} />{kind}</th>
            <td>{duration(now[i])}</td><td>{duration(later[i])}</td>
          </tr>)}</tbody>
        </table>
        <p className={s.note}>I wrote these fictional shifts to show how the job might feel. Each block counts once, by its main activity. Neither day is a time study. The employment estimates use a separate calculation.</p>
      </div>
      <div>
        <div role="group" aria-label="Which shift to read" className={s.segment}>
          <button type="button" aria-pressed={baseline} onClick={() => setBaseline(true)}>2026 shift</button>
          <button type="button" aria-pressed={!baseline} onClick={() => setBaseline(false)}>{year} shift</button>
        </div>
        <h3 className={s.shiftTitle} aria-live="polite">{worker.days[viewing].title}</h3>
        <ol className={s.agenda} aria-label={viewing + " workday"}>
          {shift.map(({ from, kind, scene }) => (
            <li key={from} className={kind < 0 ? s.break : undefined}>
              <time>{clock(from)}</time>
              <span className={s.dot} style={{ backgroundColor: palette[kind] ?? "#cbcacc" }} aria-hidden="true" />
              <span>{kind >= 0 && <span className="sr-only">{kinds[kind]}. </span>}{scene}</span>
            </li>
          ))}
          <li><time>{clock(shift[shift.length - 1].to)}</time><i /><strong>End of shift</strong></li>
        </ol>
      </div>
    </div>
  );
}

function Demand({ role, year }: { role: Role; year: Year }) {
  const [delta, setDelta] = useState(0);
  const job = jobs[role];
  const point = project(role,year);
  const varied = project(role,year,delta);
  return <div className={s.experiment}>
    <div>
      <p className={s.kicker}>My U.S. forecast for {year}</p>
      <h3>{job.role}</h3>
      <p>{job.assumption}</p>
      <p>{job.risk}</p>
      <p className={s.note}>BLS counted {number(job.base)} jobs in 2025 and projects {number(job.bls2035)} in 2035. I use the 2025 count alone as my starting point. <a href="#math">Check the method</a></p>
    </div>
    <div className={s.calc}>
      <div className={s.equation}>
        <span><strong>{job.volume[years.indexOf(year)]}</strong>Work volume</span><b>×</b>
        <span><strong>{point.time}%</strong>Time per unit</span><b>≈</b>
        <span><strong>{number(point.index)}</strong>Jobs</span>
      </div>
      <p>For every 100 units of work in 2025. One unit is one {job.unit}. Time is the share of paid time still needed per unit.</p>
      <label htmlFor="forecast-demand">Change demand from my forecast <b>{change(delta)}%</b></label>
      <input id="forecast-demand" type="range" min="-30" max="30" step="5" value={delta}
        onChange={e => setDelta(Number(e.target.value))} aria-valuetext={change(delta) + "% from the forecast"} />
      <div className={s.ends}><span>30% less</span><button type="button" onClick={() => setDelta(0)}>Reset</button><span>30% more</span></div>
      <output htmlFor="forecast-demand" aria-live="polite">
        <strong>{number(varied.index)} jobs per 100 in 2025</strong>
        About {number(Math.round(varied.jobs / 10000) * 10000)} U.S. jobs at {number(varied.volume)} units of work.
        It takes about {number(point.breakEven)} units to keep staffing flat.
      </output>
    </div>
  </div>;
}

function readSelection() {
  const params = new URLSearchParams(window.location.search);
  return {
    role: roles.find(item => item === params.get("job")) ?? "support",
    year: years.find(y => String(y) === params.get("year")) ?? 2031,
  };
}

export default function Workdays() {
  const [role, setRole] = useState<Role>("support");
  const [year, setYear] = useState<Year>(2031);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    function restore() {
      const selection = readSelection();
      setRole(selection.role);
      setYear(selection.year);
      setCopied(false);
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function update(job: Role, horizon: Year, jump = false) {
    setRole(job);
    setYear(horizon);
    setCopied(false);
    const next = new URL(window.location.href);
    next.searchParams.set("job", job);
    next.searchParams.set("year", String(horizon));
    next.hash = "workday";
    if (jump) {
      window.history.pushState(null, "", next);
      document.getElementById("workday")?.focus({ preventScroll: true });
      document.getElementById("workday")?.scrollIntoView({ block: "start" });
    } else {
      window.history.replaceState(null, "", next);
    }
  }
  async function copy() {
    const link = new URL(window.location.href);
    link.hash = "workday";
    try { await navigator.clipboard.writeText(link.href); setCopied(true); }
    catch { window.prompt("Copy this link", link.href); }
  }
  const job = jobs[role];
  const path = paths[role];
  const step = path.stages[year];
  return <>
    <section id="outlook" className={s.chapter}>
      <p className={s.kicker}>The national outlook</p>
      <h2>For every 100 jobs in 2025, how many will there be?</h2>
      <p className={s.lead}>My biggest call is that U.S. customer service employment falls about a quarter by 2046, while all three other occupations grow. A growing field can still hire fewer beginners.</p>
      <p className={s.note}>Choose a number to follow that job through a full shift. These are my scenarios for U.S. employment from all causes. The reference year is the BLS 2025 base.</p>
      <table className={s.matrix}>
        <caption className="sr-only">Projected jobs per 100 jobs in 2025. Select a cell to explore.</caption>
        <thead><tr><th scope="col">Occupation</th>{years.map(y=><th key={y} scope="col">{y}<small>{y-2026} years out</small></th>)}</tr></thead>
        <tbody>{roles.map(r => <tr key={r}>
          <th scope="row">{jobs[r].role}</th>
          {years.map(y => {
            const n = Math.round(project(r,y).index);
            return <td key={y}><button type="button" onClick={()=>update(r,y,true)}
              aria-label={jobs[r].role + " in " + y + ", " + n + " jobs per 100. Explore workday."} data-side={n >= 100 ? "up" : "down"}>
              <strong>{n}</strong>
              <span className={s.track} aria-hidden="true"><i style={{ left: (50 + Math.min(0,n-100)*1.5) + "%", width: Math.abs(n-100)*1.5 + "%" }} /></span>
            </button></td>;
          })}
        </tr>)}</tbody>
      </table>
      <p className={s.note}>The center line marks 100. Bars show the change on the same scale. A value of 74 means 26 fewer jobs for every 100 at the start. It tells us nothing about which workers leave.</p>
    </section>
    <section id="workday" className={s.chapter} tabIndex={-1}>
      <p className={s.kicker}>Four career paths</p>
      <h2>Follow a day at work</h2>
      <div className={s.pickers}>
        <div role="group" aria-label="Occupation" className={s.rolePicker}>
          {roles.map(r=><button key={r} type="button" aria-pressed={role === r} onClick={()=>update(r,year)}>{jobs[r].name}</button>)}
        </div>
        <div role="group" aria-label="Forecast year" className={s.segment}>
          {years.map(y=><button key={y} type="button" aria-pressed={year === y} onClick={()=>update(role,y)}>{y}</button>)}
        </div>
      </div>
      <div className={s.story} aria-live="polite">
        <div><p className={s.kicker}>{job.name} · {year}</p><h3>{step.title}</h3><p>{step.work}</p></div>
        <div><strong>How to get started</strong><p>{step.entry}</p>
          <a href={"/occupation-exposure/" + job.slug}>Explore the current job profile ↗</a></div>
      </div>
      <Day key={role+year} role={role} year={year} />
      <div className={s.shiftFoot}>
        <a href="#workday">Choose another shift ↑</a>
        <button type="button" onClick={copy}>{copied ? "Link copied" : "Copy link to this career and year"}</button>
      </div>
      <details className={s.fold}>
        <summary>Training, pay and what to watch in {job.name.toLowerCase()}</summary>
        <p>{path.start}</p><p>{path.pay}</p><p>{path.watch}</p>
      </details>
      <Demand key={"calc"+role+year} role={role} year={year} />
    </section>
  </>;
}
