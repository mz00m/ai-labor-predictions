"use client";

import { useEffect, useState, type ReactNode } from "react";
import { change, jobs, number, project, roles, years, paces, paceLabel, type Pace, type Role, type Year } from "./model";
import { clock, kinds, minutes, schedule, workers } from "./days";
import { paths } from "./pathways";
import County from "./County";
import Progress, { PacePicker, type Choice } from "./Progress";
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
        <p className={s.note}>These are imagined workdays at my expected pace of change. The clock shows how a person might spend a shift after machines take over some tasks.</p>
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

function Demand({ role, year, pace, onPace }: { role: Role; year: Year } & Choice) {
  const [delta, setDelta] = useState(0);
  const job = jobs[role];
  const point = project(role,year,0,pace);
  const varied = project(role,year,delta,pace);
  return <details className={s.fold}>
    <summary>Why I expect this change in jobs · Try your own forecast</summary>
    <div className={s.experiment}>
      <div>
        <p className={s.kicker}>U.S. employment in {year}</p>
        <h3>{job.role}</h3>
        <p>{job.assumption}</p><p>{job.risk}</p>
        <p className={s.note}>The Bureau of Labor Statistics counted {number(job.base)} jobs in 2025. It projects {number(job.bls2035)} in 2035. <a href="#math">How I made my own forecast</a></p>
      </div>
      <div className={s.calc}>
        <PacePicker pace={pace} onPace={onPace} />
        <p>For every 100 {job.unit} in 2025, I expect {number(point.volume)} in {year}.</p>
        <p>For the same amount of work, I expect software to save {point.digitalSaved.toFixed(1)} hours{job.physical > 0 ? " and robots to save " + point.physicalSaved.toFixed(1) + " hours" : ""} out of every 100 paid hours.</p>
        <label htmlFor="forecast-demand">Change the amount of work <b>{change(delta)}%</b></label>
        <input id="forecast-demand" type="range" min="-30" max="30" step="5" value={delta}
          onChange={e => setDelta(Number(e.target.value))} aria-valuetext={change(delta) + "% from the forecast"} />
        <div className={s.ends}><span>30% less</span><button type="button" onClick={() => setDelta(0)}>Reset</button><span>30% more</span></div>
        <output htmlFor="forecast-demand" aria-live="polite">
          <strong>{number(varied.index)} jobs for every 100 in 2025</strong>
          About {number(Math.round(varied.jobs / 10000) * 10000)} U.S. jobs for {number(varied.volume)} {job.unit} per 100 in 2025.
          {job.physical > 0 && <p>Without any new robots, the same amount of work would need about {number(varied.withoutRobots)} jobs per 100.</p>}
        </output>
      </div>
    </div>
  </details>;
}

function readSelection() {
  const params = new URLSearchParams(window.location.search);
  return {
    role: roles.find(item => item === params.get("job")) ?? "warehouse",
    pace: paces.find(item => item === params.get("pace")) ?? "central",
    year: years.find(y => String(y) === params.get("year")) ?? 2031,
  };
}

export default function Workdays({ children }: { children: ReactNode }) {
  const [pace, setPace] = useState<Pace>("central");
  const [role, setRole] = useState<Role>("warehouse");
  const [year, setYear] = useState<Year>(2031);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    function restore() {
      const selection = readSelection();
      setRole(selection.role);
      setYear(selection.year);
      setPace(selection.pace);
      setCopied(false);
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function onPace(value: Pace) {
    setPace(value);
    setCopied(false);
    const next = new URL(window.location.href);
    if (value === "central") next.searchParams.delete("pace");
    else next.searchParams.set("pace",value);
    window.history.replaceState(null, "", next);
  }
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
    link.searchParams.set("job",role);
    link.searchParams.set("year",String(year));
    link.hash = "workday";
    try { await navigator.clipboard.writeText(link.href); setCopied(true); }
    catch { window.prompt("Copy this link", link.href); }
  }
  const job = jobs[role];
  const path = paths[role];
  const step = path.stages[year];
  const forecast = project(role, year, 0, pace);
  const stocking = project("warehouse",2046,0,pace);
  const control = { pace, onPace };
  return <>
    <section id="outlook" className={s.chapter}>
      <h2>Which jobs will grow?</h2>
      <p className={s.lead}>Each percentage shows how much the number of U.S. jobs could change since 2025. Select a number to see a day in that job.</p>
      <div id="pace"><PacePicker {...control} /></div>
      <table className={s.matrix}>
        <caption className="sr-only">Estimated change in U.S. employment from 2025 under {paceLabel[pace]}. Select a percentage to explore.</caption>
        <thead><tr><th scope="col">Occupation</th>{years.map(y=><th key={y} scope="col">{y}<small>In {y-2026} years</small></th>)}</tr></thead>
        <tbody>{roles.map(r => <tr key={r}>
          <th scope="row">{jobs[r].role}</th>
          {years.map(y => {
            const n = project(r,y,0,pace).index - 100;
            const pct = change(n) + "%";
            return <td key={y}><button type="button" onClick={()=>update(r,y,true)}
              aria-label={jobs[r].role + " in " + y + ", " + pct + " vs 2025. Explore workday."} data-side={Math.abs(n)<0.5?"level":n>0?"up":"down"}>
              <strong>{pct}</strong>
              <span className={s.track} aria-hidden="true"><i style={{ left: (50 + Math.min(0,n)) + "%", width: Math.abs(n) + "%" }} /></span>
            </button></td>;
          })}
        </tr>)}</tbody>
      </table>
      <p aria-live="polite" className={s.result}><strong>Take stocking and filling orders.</strong> I expect stores and warehouses to handle 45% more items in 2046. At this pace, they’d need about <strong>{number(stocking.index)} workers for every 100 in 2025</strong>. With no new robots, they’d need about {number(stocking.withoutRobots)}.</p>
      <p className={s.note}>These are my estimates for total jobs. They include changes in demand and population. A decline can happen through fewer hires as people leave. The speed setting changes both AI software and robots throughout the page, holding the amount of work fixed. <a href="#math">See the assumptions.</a></p>
    </section>
    <Progress {...control} />
    <section id="workday" className={s.chapter} tabIndex={-1}>
      <p className={s.kicker}>Five career paths</p>
      <h2>What will a workday look like?</h2>
      <div className={s.pickers}>
        <div role="group" aria-label="Occupation" className={s.rolePicker}>
          {roles.map(r=><button key={r} type="button" aria-pressed={role === r} onClick={()=>update(r,year)}>{jobs[r].name}</button>)}
        </div>
        <div role="group" aria-label="Forecast year" className={s.segment}>
          {years.map(y=><button key={y} type="button" aria-pressed={year === y} onClick={()=>update(role,y)}>{y}</button>)}
        </div>
      </div>
      <div className={s.selected} aria-live="polite">
        <strong>{change(forecast.index-100)}% U.S. jobs since 2025</strong>
        <span>{paceLabel[pace]}{pace !== "central" && " progress"} · {year}</span>
      </div>
      <div className={s.story} aria-live="polite">
        <div><p className={s.kicker}>{job.name} · {year}</p><h3>{step.title}</h3><p>{step.work}</p></div>
        <div><strong>How to get started</strong><p>{step.entry}</p>
          <a href={"/occupation-exposure/" + job.slug}>{role==="warehouse" ? "See the broader job group" : "Explore the current job profile"} ↗</a></div>
      </div>
      <details className={s.fold}>
        <summary>Training and pay in {job.name.toLowerCase()}</summary>
        <p>{path.start}</p><p>{path.pay}</p><p>{path.watch}</p>
      </details>
      <Demand key={"calc"+role+year} role={role} year={year} {...control} />
      <Day key={role+year} role={role} year={year} />
      <div className={s.shiftFoot}>
        <a href="#workday">Choose another shift ↑</a>
        <button type="button" onClick={copy}>{copied ? "Link copied" : "Copy link to this career and year"}</button>
      </div>
    </section>
    {children}
    <County pace={pace}><PacePicker {...control} /></County>
  </>;
}
