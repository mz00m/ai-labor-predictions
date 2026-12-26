import type { RoleGuides } from "@/lib/job-evidence";
import type { Reading } from "@/lib/career-context";
import s from "./CareerContext.module.css";

type Guide = RoleGuides[string];
type Specialty = Guide["definitions"][number];
const jobs = new Intl.NumberFormat("en-US");
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function publicationDate({ date, updated, asOf, issue }: Pick<Reading, "date" | "updated" | "asOf" | "issue">) {
  const [y, m, d] = date.split("-");
  const label = d ? months[+m - 1] + " " + +d + ", " + y
    : m ? months[+m - 1] + " " + y
    : issue ? issue + " " + y : y;
  return <time dateTime={date}>{updated ? "Updated " : asOf ? "As of " : ""}{label}</time>;
}

export function Article({ item, newTab }: { item: Reading; newTab?: boolean }) {
  const target = newTab ? { target: "_blank", rel: "noreferrer" } : {};
  return <article className={s.story}>
    <div className={s.label}>{item.kind}</div>
    <h3>{item.topic}</h3>
    <p>{item.finding}</p>
    <p className={s.limit}>{item.limit}</p>
    <footer>
      <a {...target} href={item.url} aria-label={"Read about " + item.topic + " at " + item.outlet}>{item.outlet}</a>
      {item.author !== item.outlet && <> · {item.author}</>}
      {" · "}{publicationDate(item)}
      {item.source && <div><a {...target} href={item.source.url}>{item.source.title}</a></div>}
    </footer>
  </article>;
}

export function IndustryNews({ notes, detail }: { notes: Guide["notes"]; detail?: Specialty }) {
  const { question, readings } = detail?.notes ?? notes;
  const robotics = readings.some(item => item.lead === "robotics");
  return <section id="industry-news" className={s.section} aria-labelledby="news-heading">
    <h2 id="news-heading">What’s changing in the field?</h2>
    <p className={s.kicker}>Selected reading on this work and related tasks. Some examples come from other industries or countries.</p>
    <div className={s.stories}>
      {readings.map(item => <Article item={item} key={item.url} />)}
    </div>
    <div className={s.ask}>
      <h3>A question to ask at work</h3>
      <p>{question}</p>
    </div>
    {detail?.hasDirectory && <a className={s.directory} href={"https://www.onetonline.org/link/summary/" + detail.code + "#ProfessionalAssociations"}>
      Professional associations for {detail.title} at O*NET
    </a>}
    {robotics && <p className={s.note}>We found reporting through Russell Legate-Yang and Maxim Massenkoff’s
      {" "}<a href="https://www.anthropic.com/research/what-work-can-robots-do">research on robots at work</a>.
    </p>}
  </section>;
}

export function Industries({ guide, code }: { guide: Guide; code: string }) {
  const { factors, sectors, handbook } = guide;
  return <section id="industries" className={s.section} aria-labelledby="sector-heading">
    <h2 id="sector-heading">Where are the jobs?</h2>
    <p className={s.kicker}>{guide.title} · Each percentage shows the category’s share of U.S. jobs in this occupation in 2025.</p>
    <table className={s.table}>
      <thead>
        <tr>
          <th scope="col">Where people work</th>
          <th scope="col">2025<br />estimate</th>
          <th scope="col">2035<br />projection</th>
        </tr>
      </thead>
      <tbody>
        {sectors.map(row => <tr key={row.code}>
          <th scope="row">
            {row.name}
            <span className={s.share}>
              <span aria-hidden="true"><span style={{ width: row.share + "%" }} /></span>
              {row.share === 0 ? "<0.1" : row.share.toFixed(1)}%
            </span>
          </th>
          <td>{jobs.format(row.jobs)}</td>
          <td>{row.projectedJobs ? jobs.format(row.projectedJobs) : "<100"}</td>
        </tr>)}
      </tbody>
    </table>
    <p className={s.note}>Up to three of the largest categories BLS reports for this occupation.
      {sectors.some(row => row.code === "TE1100") && " Self-employment spans industries."}
      {" "}Figures are rounded. Some sectors may be missing and the shares may not add to 100%.
      {" "}<a href="https://www.bls.gov/emp/ind-occ-matrix/matrix.xlsx">BLS National Employment Matrix (Excel)</a>
      {" · "}{code} · {sectors.length === 1 ? "row " : "rows "}{sectors.map(row => row.row).join(", ")}.
    </p>
    {handbook && <details className={s.factors} key={code + "-outlook"}>
      <summary>What’s behind the BLS outlook?</summary>
      <p>BLS explains its 2025–35 projection for <strong>{handbook.title}</strong>.
        {handbook.grouped && " This covers several occupations. Their outlooks can differ."}
      </p>
      <blockquote cite={handbook.url}>{handbook.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}</blockquote>
      <p className={s.note}>Excerpt from the <a href={handbook.url}>Occupational Outlook Handbook · Job Outlook</a>
        {" · "}{publicationDate({ date: handbook.modified, updated: true })}</p>
    </details>}
    {factors.length > 0 && <details className={s.factors}>
      <summary>How might staffing change within industries?</summary>
      <p>These are BLS assumptions for 2025–35. Here, “share” means how much of an industry’s workforce is in this occupation.
        That share can fall even as the number of jobs grows.</p>
      {factors.map(factor => <div key={factor.text}>
        <h3>{factor.industries.map(item => item.name).join(" · ")}</h3>
        <blockquote>{factor.text}</blockquote>
        <small>BLS Table 1.12 · {factor.industries.length === 1 ? "row " : "rows "}{factor.industries.map(item => item.row).join(", ")}</small>
      </div>)}
      <p className={s.note}>Quoted from <a href="https://www.bls.gov/emp/tables/factors-affecting-occupational-utilization.htm">BLS staffing projections</a>
        {" · "}<a href="https://www.bls.gov/emp/ind-occ-matrix/occupation.xlsx">Table 1.12 (Excel)</a>, occupation {code}.</p>
    </details>}
  </section>;
}

export function TransferableSkills({ detail }: { detail: Specialty }) {
  const { skills } = detail;
  if (!skills.length) return null;
  const [m, y] = skills[0].date.split("/");
  return <details>
    <summary>Transferable skills · {skills.slice(0, 2).map(item => item.name).join(", ")}
      {skills.length > 2 && " and " + (skills.length - 2) + " more"}</summary>
    <p>Eight O*NET analysts rated the importance of 25 transferable skills for {detail.title}.
      {" "}The highest published average was {skills[0].mean} out of 5{skills.length > 1 ? ", a tie." : "."}</p>
    <dl className={s.skills}>
      {skills.map(skill => <div key={skill.id}>
        <dt>{skill.name}</dt>
        <dd>{skill.text} <small>95% confidence interval for importance · {Number(skill.lower).toFixed(2)} to {Number(skill.upper).toFixed(2)}</small></dd>
      </div>)}
    </dl>
    <p className={s.note}>O*NET updated these data in {months[+m - 1]} {y}. The ratings run from 1 to 5 and can be close enough that their order is uncertain. These ratings describe the work itself. Hiring demand can differ.
      {" "}<a href="https://www.onetcenter.org/dl_files/database/db_31_0_excel/Transferable%20Skills.xlsx">O*NET 31.0 skills (Excel)</a>
      {" · "}{detail.code} · {skills.map(skill => skill.id).join(", ")}</p>
  </details>;
}
