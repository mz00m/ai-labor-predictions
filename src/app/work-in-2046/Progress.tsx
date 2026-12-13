"use client";

import { useState } from "react";
import { change, number } from "./model";
import { bounds, inputKeys, nameOf, paceLabel, presets, presetRuns, type Inputs, type Scenario } from "./scenario";
import { exportPlan } from "./export";
import { adoptionSources } from "./adoption";
import { horizonCeiling } from "./capability";
import s from "./feature.module.css";
import ui from "./planner.module.css";

type Setting = keyof Inputs;
const fields: Record<Setting, [string,string,string]> = {
  digitalMonths: ["AI software", "mo", "How long until the coding tasks AI can handle double in length?"],
  physicalMonths: ["Robots", "mo", "How soon can robots do half their factory-only tasks outside the factory?"],
  slowdownYears: ["When progress slows", "yr", "Time it takes for the rate of improvement to fall by half."],
  softwareCostDecline: ["Annual drop in software costs", "%", "Assume the same AI task gets this much cheaper each year."],
  robotCostDecline: ["Annual drop in robot costs", "%", "Assume the same physical task gets this much cheaper each year."],
  rolloutYears: ["Rollout time", "yr", "The time it takes employers to automate about 63% of the work that becomes affordable, if costs and capabilities stay fixed."],
  annualGrowth: ["Annual growth in demand", "%", "How fast would the amount of work grow if automation stayed at today’s level?"],
  rework: ["Time spent checking AI’s work", "%", "At 20%, a person spends 12 minutes checking or fixing each hour the machine takes over."],
  rebound: ["Time spent on new work", "%", "At 50%, a team spends half the hours it saves serving more customers or improving service."],
};
const steps: [string,Setting[]][] = [
  ["How fast do the tools improve?",["digitalMonths","physicalMonths","slowdownYears"]],
  ["When will employers use it?",["softwareCostDecline","robotCostDecline","rolloutYears"]],
  ["What happens to the hours saved?",["annualGrowth","rework","rebound"]],
];
const fmt = (v:number) => v.toLocaleString("en-US",{maximumFractionDigits:1});
const pct = (v:number) => fmt(v*100)+"%";
const millions = (v:number) => (v/1e6).toFixed(1)+"m";
const formatAmount = (key:Setting,n:number) => fmt(n)+(fields[key][1]==="%"?"%":" "+fields[key][1]);
const planName = (input:Inputs) => {
  const key = nameOf(input);
  return key ? paceLabel[key] : "Custom";
};

function Chart({ run, year, jump }: {run:Scenario; year:number; jump:(year:number)=>void}) {
  const [view, setView] = useState<"digital"|"physical"|"firms"|"jobs">("digital");
  const values = run.paths.map((p,i)=>{
    if (view==="jobs") return [run.totals[i].reference/1e6,run.totals[i].required/1e6];
    if (view==="firms") return [100*p.digitalFirms,100*p.physicalFirms];
    return [p[view]*100,p[view]*(view==="digital"?p.digitalUse:p.physicalUse)*100];
  });
  const isJobs = view==="jobs";
  const ceiling = isJobs? Math.ceil(Math.max(...values.flat())/20)*20 : 100;
  const floor = isJobs? Math.max(0,Math.floor((Math.min(...values.flat())-5)/20)*20):0;
  const x = (n:number) => 100*n/20;
  const y = (n:number) => 100-(n-floor)/(ceiling-floor)*100;
  const caption = view==="firms"?"Share of U.S. employers using AI or robots. Some use both.":
    isJobs?"U.S. jobs needed, in millions, at today’s hours per job.":
    "For every 100 hours of selected "+(view==="digital"?"computer work":"physical work")+", how many could machines do?";
  const labels = isJobs? ["No further automation","Your scenario"]:view==="firms"?["Using AI","Using robots"]:["Can do","Expected use"];
  const display = (n:number)=>fmt(n)+(isJobs?"m":view==="firms"?"%":" h");
  return <div className={ui.chart}>
    <div className={ui.chartTabs} role="group" aria-label="Chart">
      {(["digital","physical","firms","jobs"] as const).map((k,i)=><button type="button" key={k} onClick={()=>setView(k)} aria-pressed={view===k}>{["Software","Robots","Employers","Jobs"][i]}</button>)}
    </div>
    <p>{caption}</p>
    <div className={ui.legend}>{labels.map((l,i)=><span key={l}><i/>{l} <b>{display(values[year-2026][i])}</b></span>)}</div>
    <div className={ui.plot} aria-hidden="true">
      {[0,1,2,3,4].map(t=><div key={t} style={{bottom:(t*25)+"%"}}><span>{fmt(floor+(ceiling-floor)*t/4)}{view==="firms"?"%":isJobs?"m":""}</span></div>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <line x1={x(year-2026)} x2={x(year-2026)} y1={0} y2={100} stroke="#737b90" vectorEffect="non-scaling-stroke" strokeDasharray="4 3"/>
        {[0,1].map(i=><polyline key={i} points={values.map((v,t)=>x(t)+","+y(v[i])).join(" ")} fill="none" stroke={i?"#087968":"#414cb3"} strokeWidth="3" strokeLinejoin="round" strokeDasharray={i?undefined:"6 3"} vectorEffect="non-scaling-stroke"/>)}
      </svg>
      {values[year-2026].map((n,i)=><i key={i} style={{left:x(year-2026)+"%",top:y(n)+"%",background:i?"#087968":"#414cb3"}}/>)}
      <input type="range" aria-label="Year on chart" value={year} min={2026} max={2046} onChange={e=>jump(+e.target.value)}/>
    </div>
    <div className={ui.ticks}>{[2026,2031,2036,2041,2046].map(t=><button type="button" key={t} onClick={()=>jump(t)} aria-pressed={year===t}>{t}</button>)}</div>
    <div className={ui.year}><label htmlFor="scenario-year">Year <b>{year}</b></label><input id="scenario-year" type="range" min={2026} max={2046} value={year} onChange={e=>jump(+e.target.value)}/></div>
    {view==="digital" && run.paths.some(p=>p.digitalHours>=horizonCeiling) && <p className={s.note}>The blue line levels off in {run.paths.find(p=>p.digitalHours>=horizonCeiling)!.year}. The model stops at eight weeks of coding per task.</p>}
    {view==="firms" && <p className={s.note}>The robot estimate starts from a 2020–22 survey. We don’t have an equivalent 2026 count.</p>}
    <details className={ui.yearsTable}>
      <summary>Annual figures and sources</summary>
      <table className={s.inputTable}>
        <thead><tr><th>Year</th>{labels.map(l=><th key={l}>{l}</th>)}</tr></thead>
        <tbody>{values.map((v,i)=><tr key={i}><th scope="row">{2026+i}</th><td>{display(v[0])}</td><td>{display(v[1])}</td></tr>)}</tbody>
      </table>
      <a href="#math">How the estimates work</a>
    </details>
  </div>;
}

type Props = {
  run: Scenario; year: number; pinned?: Scenario;
  update: (input: Inputs, year:number, pin?: Inputs)=>void;
};
export default function Progress({run,year,pinned,update}: Props) {
  const { input } = run;
  const i = year-2026;
  const [copied, setCopied] = useState("");
  const changeSettings = (value: Inputs, at = year) => {setCopied(""); update(value,at,pinned?.input);};
  const compare = pinned ?? presetRuns.central;
  const active = nameOf(input);
  const snapshot = run.paths[i];
  const use = run.totals[i];
  async function share() {
    const target = new URL(location.href);
    target.hash = "scenario";
    try { await navigator.clipboard.writeText(target.href); setCopied(target.href); }
    catch { window.prompt("Copy this scenario link",target.href); }
  }
  function download() {
    const csv = exportPlan([{label:"Selected",scenario:run},...(pinned?[{label:"Saved",scenario:pinned}]:[])]);
    const a = document.createElement("a");
    a.download = "jobsdata-scenario-2026-2046.csv";
    a.href = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  return <>
    <section id="scenario" className={s.chapter}>
      <h2>How much work will AI do?</h2>
      <p>Choose a scenario, then move the year slider.</p>
      <div className={ui.presets} role="group" id="pace" aria-label="Scenario">
        {(["slow","central","fast","delayed"] as const).map(k=><button type="button" key={k} aria-pressed={active===k} onClick={()=>changeSettings(presets[k])}>{paceLabel[k]}</button>)}
      </div>
      <div className={ui.desk}>
        <div className={ui.settings}>
          <div><b>{planName(input)}</b><button type="button" onClick={()=>{setCopied("");update(presets.central,2031);}}>Reset all</button></div>
          {steps.map(([label,keys],j)=><details key={label} name="plan-settings" className={ui.step}>
            <summary><b>{j+1}</b>{label}</summary>
            {keys.map(key=><div key={key} className={ui.slider}>
              <label htmlFor={"arg-"+key}>{fields[key][0]} <b>{formatAmount(key,input[key])}</b></label>
              <input type="range" id={"arg-"+key} min={bounds[key][0]} max={bounds[key][1]} step={bounds[key][2]} value={input[key]} aria-valuetext={formatAmount(key,input[key])}
                onChange={e=>changeSettings({...input,[key]:+e.target.value})}/>
              <span>{fields[key][2]}</span>
            </div>)}
          </details>)}
          <div className={ui.tools}>
            <button type="button" onClick={()=>{setCopied("");update(input,year,pinned?undefined:input);}}>{pinned?"Clear saved comparison":"Save for comparison"}</button>
            <button type="button" onClick={share}>{copied && copied.split("#")[0]===location.href.split("#")[0]?"Link copied":"Copy link"}</button>
            <button type="button" onClick={download}>Download CSV</button>
          </div>
        </div>
        <Chart run={run} year={year} jump={v=>changeSettings(input,v)} />
      </div>
      <div className={ui.finding} aria-live="polite">
        <b>{year} · {planName(input)}</b>
        <p><strong>Computer work</strong> · AI could handle {fmt(snapshot.digital*100)} of 100 hours. Employers would give it {fmt(snapshot.digital*snapshot.digitalUse*100)}.</p>
        <p><strong>Physical work</strong> · Robots could handle {fmt(snapshot.physical*100)} of 100 hours. Employers would give them {fmt(snapshot.physical*snapshot.physicalUse*100)}.</p>
      </div>
      <p className={s.note}>Only tasks like entering orders or moving boxes count here. <a href="#math">See what counts.</a></p>
      {(pinned || active!=="central") && <Comparison run={run} reference={compare} pinned={!!pinned} i={i}/>}
    </section>
    <section id="firms" className={s.chapter}>
      <p className={s.kicker}>U.S. employers</p>
      <h2>How many employers will use AI?</h2>
      <p>A corner shop and a national chain each count as one employer. Big firms tend to start sooner.</p>
      <table className={s.inputTable}>
        <thead><tr><th>{year} estimate</th><th>Software</th><th>Robots</th></tr></thead>
        <tbody>
          <tr><th>Employers using it</th><td>{pct(snapshot.digitalFirms)}</td><td>{pct(snapshot.physicalFirms)}</td></tr>
          <tr><th>Employees at those firms</th><td>{pct(snapshot.digitalReach)}</td><td>{pct(snapshot.physicalReach)}</td></tr>
          <tr><th>Cost of a task that cost $100 in 2026</th><td>{cost(snapshot.softwareCost)}</td><td>{cost(snapshot.robotCost)}</td></tr>
        </tbody>
      </table>
      <p className={s.note}>Starting points · <a href={adoptionSources.btos}>Census AI survey</a> and <a href={adoptionSources.abs}>2020–22 robotics survey</a>.</p>
      <p className={s.note}>Costs exclude equipment purchases and setup.</p>
    </section>
    <Impact run={run} year={year} jump={v=>changeSettings(input,v)} saved={use.saved}/>
  </>;
}

function cost(n:number) { return n<.01 ? "Under 1¢" : "$"+(n<1?n.toFixed(2):fmt(n)); }

function Comparison({run,reference,pinned,i}:{run:Scenario;reference:Scenario;pinned:boolean;i:number}) {
  const a = reference.paths[i], b = run.paths[i];
  const rows = [
    ["Computer work AI could do",pct(a.digital),pct(b.digital)],
    ["Employers using AI",pct(a.digitalFirms),pct(b.digitalFirms)],
    ["Computer work AI does",pct(a.digital*a.digitalUse),pct(b.digital*b.digitalUse)],
    ["Physical work robots could do",pct(a.physical),pct(b.physical)],
    ["Employers using robots",pct(a.physicalFirms),pct(b.physicalFirms)],
    ["Physical work robots do",pct(a.physical*a.physicalUse),pct(b.physical*b.physicalUse)],
    ["Jobs needed for the work",millions(reference.totals[i].required),millions(run.totals[i].required)],
  ];
  return <div className={ui.compare}>
    <h3>Compare forecasts for {a.year}</h3>
    <p className={s.note}>{pinned?"Copy the link to keep both forecasts.":"Compare your choices with my forecast."}</p>
    <table className={s.inputTable}>
      <thead><tr><th>U.S. estimates</th><th>{pinned?"Saved":"My forecast"}</th><th>Selected</th></tr></thead>
      <tbody>{rows.map(([key,v,w])=><tr key={key}><th scope="row">{key}</th><td>{v}</td><td>{w}</td></tr>)}</tbody>
    </table>
    <details className={ui.yearsTable}><summary>Compare the assumptions</summary>
      <table className={s.inputTable}>
        <thead><tr><th>Setting</th><th>{pinned?"Saved":"My forecast"}</th><th>Selected</th></tr></thead>
        <tbody>{inputKeys.map(k=><tr key={k}><th scope="row">{fields[k][0]}</th><td>{formatAmount(k,reference.input[k])}</td><td>{formatAmount(k,run.input[k])}</td></tr>)}</tbody>
      </table>
    </details>
  </div>;
}

function Impact({run,year,jump,saved}:{run:Scenario;year:number;jump:(y:number)=>void;saved:number}) {
  const [sort,setSort] = useState("saved");
  const row = run.totals[year-2026];
  const byGrowth = sort === "growth";
  const groups = [...row.groups].sort((a,b)=>byGrowth ? b.change-a.change : sort==="name"?a.title.localeCompare(b.title):sort==="size"?b.base-a.base:b.saved-a.saved);
  const extent = Math.max(1, ...groups.map(g=>Math.abs(g.change)));
  return <section id="economy" className={s.chapter}>
    <p className={s.kicker}>The U.S. economy</p>
    <h2>How many hours could workers save?</h2>
    <p>I start with the <a href="https://www.bls.gov/oes/special-requests/oesm25nat.zip">155.5 million U.S. payroll jobs</a> counted in May 2025. This excludes self-employed workers.</p>
    <div className={ui.actions}>
      <label>Forecast year <select value={year} onChange={e=>jump(+e.target.value)}>{run.totals.map(t=><option key={t.year}>{t.year}</option>)}</select></label>
      <a href="#scenario">{planName(run.input)} · Change assumptions ↑</a>
    </div>
    <div className={ui.balance} aria-live="polite">
      <b>For every 100 hours of work in {year}</b>
      <div className={ui.hours}>
        <div><strong>{fmt(row.gross*100/row.reference)}</strong>hours go to machines</div>
        <div><strong>{fmt(row.checks*100/row.reference)}</strong>hours go to checks and fixes</div>
        <div><strong>{fmt(saved)}</strong>hours saved</div>
      </div>
      <p>{year===2026?"Choose a year after 2026 to see how much more work machines take over.":<>If employers use {run.input.rebound}% of the savings for new work, people still work <b>{fmt(100*row.required/row.reference)} hours</b>.</>}</p>
    </div>
    <h3>How many jobs would that take?</h3>
    <p>Employers would need <strong>{(row.required/1e6).toFixed(1)} million jobs</strong> in {year}. Keeping automation at 2026 levels would take <strong>{(row.reference/1e6).toFixed(1)} million</strong>.</p>
    <p className={s.note}>This assumes hours per job stay the same. Employers could also cut overtime or leave openings unfilled.</p>
    <div className={ui.actions}>
      <h3>All 22 occupation groups</h3>
      <label>Sort by <select value={sort} onChange={e=>setSort(e.target.value)}><option value="saved">Hours saved</option><option value="growth">Job growth</option><option value="size">Number of jobs</option><option value="name">Name</option></select></label>
    </div>
    <p className={s.note}>{byGrowth ? "Estimated change in jobs since 2025. Gains go right and losses go left." : "Hours saved per 100 after checking the work."} Open a row for job counts.</p>
    <div className={ui.groupList}>
      {groups.map(g=><details key={g.id}>
        <summary>
          <span>{g.shortTitle}</span>
          {byGrowth ? <>
            <span aria-hidden="true" className={ui.shift}><i style={{
              width: Math.abs(g.change) * 50 / extent + "%",
              left: (50 + Math.min(0, g.change) * 50 / extent) + "%",
              background: g.change < 0 ? "var(--coral)" : "var(--teal)",
            }}/></span>
            <b style={{color:g.change < 0 ? "var(--coral)" : "var(--teal)"}}>{change(g.change,1)}%</b>
          </> : <>
            <span aria-hidden="true"><i style={{width:g.saved+"%"}}/></span><b>{fmt(g.saved)} h</b>
          </>}
        </summary>
        <p><strong>{g.title}</strong> · {number(g.base)} jobs in May 2025.</p>
        <p>Software saves {fmt(g.digitalSaved)} hours and robots save {fmt(g.physicalSaved)} per 100.</p>
        <p>In {year}, it would take about <b>{number(Math.round(g.required/1000)*1000)} jobs</b> to do the remaining work and new assignments ({change(g.change,1)}% from the starting level). At the 2026 level of automation it would take {number(Math.round(g.reference/1000)*1000)}.</p>
      </details>)}
    </div>
    <p className={s.note}>All groups assume the same growth in demand. The <a href="#outlook">five careers below</a> use separate estimates. <a href="#math">Check the calculation</a></p>
  </section>;
}
