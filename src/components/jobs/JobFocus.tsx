"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import type { JobLine, JobTrend } from "@/lib/job-trends";
import type { RoleGuides } from "@/lib/job-evidence";
import { describeProjection } from "@/lib/job-trend-ranking";
import { jobPath, medicalBillingRoles, roles } from "@/lib/job-directory";
import styles from "@/app/jobs/guide.module.css";
import { Industries, IndustryNews, TransferableSkills } from "./CareerContext";
import s from "./JobFocus.module.css";

const integer = new Intl.NumberFormat("en-US");
const table = "https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm";
const exposure = "https://www.bls.gov/emp/publications/ai-exposure-categories.htm";
const oews = "https://www.bls.gov/oes/special-requests/oesm25nat.zip";
const openings = (n: number) => n ? integer.format(n) : "<100";
function pay(row: Pick<JobLine, "hourly" | "wage2025">) {
  if (row.wage2025 === null) return "Unavailable";
  return "$" + (row.hourly ? row.wage2025.toFixed(2) : integer.format(row.wage2025));
}

type Selection = { code: string; specialty: string };
type Focus = {
  trend: JobTrend | null;
  role?: JobLine;
  specialty: string;
  select: (code: string, specialty?: string) => void;
};
const Context = createContext<Focus | null>(null);
export function useJobFocus() {
  const focus = useContext(Context);
  if (!focus) throw new Error("JobFocus is missing");
  return focus;
}

// Keep the static group page available without JS. Isolate useSearchParams
// so only the observer suspends. Listen to same-path navigation and history.
function ObserveSelection({ onChange }: { onChange: (s: Selection) => void }) {
  const params = useSearchParams();
  useEffect(() => {
    onChange({ code: params.get("role") ?? "", specialty: params.get("specialty") ?? "" });
  }, [params, onChange]);
  return null;
}

export function JobFocus({ trend, children }: { trend: JobTrend | null; children: ReactNode }) {
  const [{ code, specialty }, setSelection] = useState({ code: "", specialty: "" });
  const role = trend?.roles.length === 1 ? trend.roles[0] : trend?.roles.find(r => r.code === code);
  function select(next: string, detail = "") {
    const url = new URL(window.location.href);
    if (next && trend && trend.roles.length > 1) url.searchParams.set("role", next);
    else url.searchParams.delete("role");
    if (detail) url.searchParams.set("specialty", detail);
    else url.searchParams.delete("specialty");
    window.history.pushState(null, "", url);
    setSelection({ code: next, specialty: detail });
  }
  return <Context.Provider value={{ trend, role, specialty, select }}>
    <Suspense fallback={null}><ObserveSelection onChange={setSelection} /></Suspense>
    {children}
  </Context.Provider>;
}

export function RolePicker() {
  const { trend, role, select } = useJobFocus();
  if (!trend || trend.roles.length < 2) return null;
  return <label className={s.picker}>
    Choose your occupation
    <select value={role?.code ?? ""} onChange={e => select(e.target.value)}>
      <option value="">All {trend.roles.length} occupations together</option>
      {trend.roles.map(row => <option key={row.code} value={row.code}>{row.title}</option>)}
    </select>
  </label>;
}

function Career({ role, guide }: { role: JobLine; guide: RoleGuides[string] }) {
  const { specialty, select } = useJobFocus();
  const { definitions } = guide;
  const generic = definitions.length === 1 ? definitions[0]
    : definitions.find(d => d.title.toLowerCase() === role.title.toLowerCase());
  const detail = definitions.find(d => d.code === specialty) ?? generic;
  return <>
    {definitions.length > 1 && <div className={s.specialty}>
      <label className={s.picker}>Explore a specialty
        <select value={detail?.code ?? ""} onChange={e => select(role.code, e.target.value)}>
          {!generic && <option value="">Choose a specialty to see examples</option>}
          {definitions.map(d => <option value={d.code} key={d.code}>{d.title}</option>)}
        </select>
      </label>
      <p className={styles.source}>Choose a specialty for its reading and work examples. BLS figures and typical training cover the full occupation.</p>
    </div>}
    <IndustryNews key={detail?.code ?? role.code} notes={guide.notes} detail={detail} />
    <Industries guide={guide} code={role.code} />
    <Work role={role} guide={guide} detail={detail} />
  </>;
}

function Work({ role, guide, detail }: {
  role: JobLine;
  guide: RoleGuides[string];
  detail?: RoleGuides[string]["definitions"][number];
}) {
  return <section id="work" className={s.work} aria-labelledby="work-heading">
    <h2 id="work-heading">What does the work involve?</h2>
    {detail && <div className={s.description} key={detail.code}>
      <p>{detail.text}</p>
      {detail.tasks.length > 0 && <details>
        <summary>Examples of everyday tasks</summary>
        <ul>{detail.tasks.map(task => <li key={task.id}>{task.text} <small>O*NET · {task.date}</small></li>)}</ul>
      </details>}
      <TransferableSkills detail={detail} />
      <a href={"https://www.onetonline.org/link/summary/" + detail.code}>O*NET® · {detail.title}</a>
    </div>}
    <dl className={s.training}>
      <div><dt>Typical entry education</dt><dd>{guide.education}</dd></div>
      <div><dt>Related work experience</dt><dd>{guide.experience}</dd></div>
      <div><dt>On-the-job training</dt><dd>{guide.training}</dd></div>
    </dl>
    <p className={styles.source}><a href={table}>BLS entry and training categories</a> describe a typical path in the U.S. Individual employers and licensing bodies may ask for more.</p>
    <p className={s.exposure}><strong>{guide.exposure} relative AI exposure</strong> · BLS compares occupations using research on what AI could do and records of how people use AI tools. This category can’t tell you whether an employer will cut jobs.</p>
    <details>
      <summary>How BLS compares exposure</summary>
      <p>BLS calls this measure “Super Intelligence (SI) exposure.” Its four categories run from low to very high. Some estimates of capabilities date to 2023 or earlier. Usage data cover selected tools, and BLS estimates some missing values. JobsData’s automation scores use a separate method.</p>
      <a href={exposure}>BLS methods and limitations</a>{" · "}
      <a href="https://www.bls.gov/emp/ind-occ-matrix/ai-exposure-categories.xlsx">BLS table (Excel) · {role.code}</a>
    </details>
    {detail && detail.related.length > 0 && <details key={detail.code + "-compare"} className={s.compare}>
      <summary>Compare pay and openings in related occupations</summary>
      <p>O*NET links this work to the roles below. Figures cover each full U.S. occupation. Pay is the May 2025 median for employees. Openings are annual projections for 2025–35, including replacements. Qualifications may differ.</p>
      {detail.related.map(other => <Link prefetch={false} href={other.href} key={other.href}>
        <span>{other.name || other.title} →{other.name && other.name.toLowerCase() !== other.title.toLowerCase() && <small>BLS · {other.title}</small>}</span>
        <span>{other.wage2025 === null ? "Pay unavailable" : pay(other) + (other.hourly ? " / hour" : " / year")}</span>
        <span>{openings(other.openings)} openings</span>
      </Link>)}
    </details>}
    <p className={styles.source}>Work descriptions, tasks, transferable skills and related occupations adapted from <a href="https://www.onetcenter.org/db_releases.html">O*NET® 31.0</a>, U.S. Department of Labor, Employment and Training Administration, under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The department hasn’t reviewed or endorsed these adaptations.</p>
  </section>;
}

export function JobSummary({ title, guides, standalone = false }: { title: string; guides: RoleGuides; standalone?: boolean }) {
  const { role, trend, specialty } = useJobFocus();
  const focus = role && guides[role.code].definitions.find(d => d.code === specialty);
  const current = role ?? trend;
  const billing = role && medicalBillingRoles[role.code];
  const grouped = trend && trend.roles.length > 1;
  const mixed = grouped && !role && trend.roles.some(r=>r.changePct<0) && trend.roles.some(r=>r.changePct>0);
  return <>
    <header className={styles.intro}>
      {grouped && <RolePicker />}
      {grouped && !role && <p className={styles.source}>Choose an occupation above for industry news, skills and workplace trends.</p>}
      <h1 className="publication-title">{focus?.title ?? (grouped && role ? role.title : title)}</h1>
      {focus && role && <p className={s.scope}>BLS reports the following figures for <strong>{role.title}</strong>.</p>}
      {billing && role && <p className={s.scope}>
        <strong>{billing.label}.</strong> {billing.description}{" "}
        <a href={"https://www.onetonline.org/link/summary/" + role.code + ".00"}>O*NET duties</a>{" · "}
        <Link href={jobPath(roles.get(billing.other)!)}>See {medicalBillingRoles[billing.other].label.toLowerCase()}</Link>.
      </p>}
      {current ? <p>U.S. projections show <strong>{describeProjection(current)}</strong>
        {grouped && !role && " across these " + trend.roles.length + " occupations"} from 2025 to 2035.
        {mixed && " Some occupations could grow while others shrink."}
      </p> : <p>Explore the work and training involved in military service.</p>}
      <nav className={styles.jump} aria-label="Job guide">
        {role && <>
          <a href="#industry-news">Industry news</a>
          <a href="#industries">Industries</a>
          <a href="#work">Skills and training</a>
        </>}
        {trend && <a href="#trends">Jobs and pay</a>}
        {!standalone && <>
          <a href="#tasks">AI and tasks</a>
          <a href="#outlook">Your future workweek</a>
          <a href="#paths">Other careers</a>
        </>}
      </nav>
      {current && <dl className={styles.numbers} aria-live="polite" aria-atomic="true">
        <div><dt>U.S. jobs · 2025</dt><dd>{integer.format(current.jobs2025)}</dd></div>
        <div><dt>{role?.hourly ? "Median hourly pay" : role?.wage2025 != null ? "Median annual pay" : "Median pay"} · May 2025</dt>
          <dd>{role ? pay(role) : <a href="#trends">By role ↓</a>}</dd></div>
        <div><dt>Openings per year · 2025–35 forecast</dt><dd>{openings(current.openings)}</dd></div>
      </dl>}
      {current && <p className={styles.source}>
        <a href={table}>BLS projections{role ? " · " + role.code : ""}</a> include self-employment and openings to replace people who retire or change careers. <a href={oews}>Pay (ZIP)</a> covers employees only.
        {!focus && !grouped && role && title !== role.title && <> BLS occupation · {role.title}.</>}
      </p>}
    </header>
    {role && <Career key={role.code} role={role} guide={guides[role.code]} />}
  </>;
}
