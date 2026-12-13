"use client";

import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr/CaretDown";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { JobPathways } from "@/lib/job-pathways";
import { rankPathways } from "@/lib/rank-pathways";
import s from "./Pathways.module.css";

const money = (wage: number) => "$" + wage.toLocaleString("en-US");

function change(value: number | null, pay = false) {
  if (value === null) return "No comparison";
  if (!value) return "Same";
  const n = Math.abs(value);
  const amount = pay ? money(n) : n + (n === 1 ? " point" : " points");
  return amount + (value > 0 ? " higher" : " lower");
}

function projection({ changePct, openings }: JobPathways["roles"][string]) {
  if (changePct === null || openings === null) return "U.S. forecast unavailable";
  const pct = changePct ? Math.abs(changePct).toFixed(1) + "% " + (changePct > 0 ? "more jobs" : "fewer jobs") : "Little change";
  return pct + " · " + (openings ? openings.toLocaleString("en-US") : "Under 100") + " openings a year";
}

export default function PathwayList({ model, areas }: { model: JobPathways; areas: string[][] }) {
  const [role, setRole] = useState(0);
  const [area, setArea] = useState(0);
  const [betterOnly, setBetterOnly] = useState(false);
  const [growthOnly, setGrowthOnly] = useState(false);
  const [all, setAll] = useState(false);
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const requested = model.routes.findIndex(r => r.soc === query.get("role"));
    if (requested >= 0) setRole(requested);
    const region = query.get("state")?.toUpperCase();
    const index = areas.findIndex(([abbr]) => abbr === region);
    if (index > 0) setArea(index);
  }, [areas, model.routes]);

  const route = model.routes[role];
  const current = model.roles[route.soc];
  const wage = current.wages[area];
  const matches = rankPathways(model, route, area, growthOnly);
  const filtered = betterOnly && wage ? matches.filter(m => m.improves) : matches;
  const shown = all ? filtered : filtered.slice(0, 3);
  const [abbr, location] = areas[area];

  return <>
    <div className={s.choices}>
      {model.routes.length > 1 && <label>
        Starting job
        <select value={role} onChange={e => {setRole(+e.target.value); setAll(false); setBetterOnly(false);}}>
          {model.routes.map(({ soc }, i) => <option key={soc} value={i}>{model.roles[soc].title}</option>)}
        </select>
      </label>}
      <label>
        Compare pay in
        <select value={area} onChange={e => {setArea(+e.target.value); setAll(false); setBetterOnly(false);}}>
          {areas.map(([key, name], i) => <option key={key} value={i}>{name}</option>)}
        </select>
      </label>
      <label className={s.check}>
        <input type="checkbox" disabled={!wage} checked={!!wage && betterOnly}
          onChange={e => {setBetterOnly(e.target.checked); setAll(false);}} />
        Only higher pay and lower risk
      </label>
      <label className={s.check}>
        <input type="checkbox" checked={growthOnly}
          onChange={e => {setGrowthOnly(e.target.checked); setAll(false);}} />
        Only jobs projected to grow
      </label>
    </div>
    <div className={s.base}>
      <strong>{current.title}</strong>
      <span>{wage ? money(wage) + " median pay" : "No pay figure in " + location} · Risk score {current.score}/100</span>
      <span className={s.forecast}>{projection(current)}</span>
    </div>
    <p className={s.hint}>2025 pay · U.S. risk scores and 2025–35 job projections</p>
    <p role="status" className={s.status}>
      {!matches.length && growthOnly ? "No growing jobs match this search. Try another state or clear the growth filter."
        : !matches.length ? "No related jobs have published pay here. Try another state."
        : !filtered.length ? "No related jobs meet all these conditions. Try clearing a filter."
        : !wage ? "You can compare risk scores, but pay differences need a wage for the starting job."
        : filtered.some(m => m.improves) ? "Jobs with higher pay and a lower score come first."
        : "No match has both higher pay and a lower score. Here are the closest options."}
    </p>
    <ul>
      {shown.map(({ dest, shared, more, scoreDiff, payDiff, wage: pay, rank }) => (
        <li key={dest.soc}>
          <div className={s.job}>
            <Link href={"/jobs/" + dest.slug + (area ? "?state=" + abbr : "")
              + (dest.group ? (area ? "&" : "?") + "role=" + dest.soc + "#trends" : "")}>{dest.title} <ArrowRightIcon size={14} weight="bold" aria-hidden="true" className="inline-block align-[-0.12em]" /></Link>
            <p>{shared.length ? "Both jobs involve " + shared.join(" and ") + "." : "O*NET lists these jobs as related."}</p>
          </div>
          <div className={s.stat}>
            <strong>{pay ? money(pay) : "Pay unavailable"}</strong>
            <span data-gain={payDiff !== null && payDiff > 0}>{change(payDiff, true)}</span>
          </div>
          <div className={s.stat}>
            <strong>Risk {dest.score}/100</strong>
            <span data-gain={scoreDiff < 0}>{change(scoreDiff)}</span>
          </div>
          <span className={s.forecast}>{projection(dest)}</span>
          <details>
            <summary>Skills and training</summary>
            {more && <p>This job puts more weight on {more}.</p>}
            <p>Typical entry education · {dest.education}</p>
            {dest.experience !== "None" && <p>Related work experience · {dest.experience}</p>}
            {dest.training !== "None" && <p>Training · {dest.training}</p>}
            {dest.group && <p>The score covers the whole group ({dest.group}). Pay is for this specific job.</p>}
            <p><a href={dest.handbook + "#tab-4"}>Check qualifications and licenses</a> · <a href={"https://www.onetonline.org/link/summary/" + dest.soc + ".00"}>O*NET {rank <= 10 ? "primary" : "additional"} match</a></p>
          </details>
        </li>
      ))}
    </ul>
    {filtered.length > 3 && <button type="button" aria-expanded={all} onClick={() => setAll(!all)}>
      {all ? "Show fewer jobs" : "Compare all " + filtered.length + " jobs"}
      <CaretDownIcon size={16} aria-hidden="true" className={`inline-block align-[-0.15em] ml-1 ${all ? "rotate-180" : ""}`} />
    </button>}
    <details className={s.methods}>
      <summary>How we match jobs</summary>
      <p>We start with <a href={"https://www.onetonline.org/link/summary/" + current.soc + ".00#RelatedOccupations"}>O*NET’s related jobs</a> that we can link to a JobsData score. Within each group of results we keep O*NET’s order.</p>
      <p>Shared skills and activities rate at least 3 out of 5 for importance in both jobs. We highlight skills that stand out compared with other jobs. “More weight” means a gap of at least half a point.</p>
      <p><a href="https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm">BLS national pay and training</a> and <a href="https://www.bls.gov/oes/current/oessrcst.htm">May 2025 state pay</a> cover individual occupations. State results require published employment and median pay. Pay excludes self-employed workers.</p>
      <p><a href="https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm">BLS job projections</a> cover U.S. occupations. Openings include replacements when workers change careers or retire. They describe expected demand through 2035.</p>
      <p>Scores reflect automation pressure across the <Link href={"/occupation-exposure/" + current.slug}>job group</Link>. A lower score can’t guarantee job security.</p>
      <p>JobsData adapted the <a href="https://www.onetcenter.org/database.html">O*NET 31.0 Database</a>, U.S. Department of Labor, Employment and Training Administration, under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The department hasn’t reviewed or endorsed these changes.</p>
    </details>
  </>;
}
