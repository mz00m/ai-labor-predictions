"use client";

import Link from "next/link";
import SearchCombobox from "../SearchCombobox";
import { useId, useMemo, useState, type ReactNode } from "react";
import styles from "@/app/jobs/guide.module.css";
import s from "./TaskSearch.module.css";

type Library = typeof import("@/lib/job-task-search");
const examples = ["Prepare tax returns", "Draw blood", "Read blueprints"];

// Keep the reader's words in the current page only. A new task search
// starts on explicit selection, without URL parameters or browser storage.
export default function JobFinder({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState({ term: "", id: 0 });
  return <>
    <div className={styles.lookup}><SearchCombobox jobsOnly
      onTryTasks={term => setRequest(prev => ({ term, id: prev.id + 1 }))} /></div>
    {children}
    <TaskSearch key={request.id} initial={request.term} />
  </>;
}

function TaskSearch({ initial }: { initial: string }) {
  const id = useId();
  const [library, setLibrary] = useState<Library>();
  const [query, setQuery] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [limit, setLimit] = useState(4);
  const matches = useMemo(() => library?.searchTasks(query) ?? [], [library, query]);

  async function prepare() {
    if (library || loading) return;
    setLoading(true);
    setFailed(false);
    try { setLibrary(await import("@/lib/job-task-search")); }
    catch { setFailed(true); }
    finally { setLoading(false); }
  }
  function change(value: string) {
    setLimit(4);
    setQuery(value);
    void prepare();
  }

  return <section id="by-task" className={s.tasks} aria-labelledby={id}>
    <h2 id={id}>Explore occupations by task</h2>
    <p>Job titles vary. Try a few words from a task you do at work. Each result shows the sentence that matched.</p>
    <label className={s.label}>Search O*NET® tasks in English
      <input type="search" autoFocus={!!initial} value={query} maxLength={120} autoComplete="off" placeholder="For example, prepare tax returns"
        onFocus={prepare} onChange={e => change(e.target.value)} />
    </label>
    <div className={s.examples}>{examples.map(text =>
      <button type="button" key={text} onClick={() => change(text)}>{text}</button>)}
    </div>
    <p role="status">{failed ? "Task search couldn’t load. Try again or browse by occupation."
      : !query.trim() ? "" : loading ? "Loading task descriptions…"
      : !matches.length ? "No matching task in this list. Try fewer words or a different verb."
      : "Showing " + Math.min(limit, matches.length) + " of " + matches.length + (matches.length === 1 ? " match" : " matches")}</p>
    {matches.length > 0 && <ol>
      {matches.slice(0, limit).map(({ code, href, task, title, occupation }) =>
        <li key={code}>
          <Link prefetch={false} href={href}>{title} →</Link>
          {title.toLowerCase() !== occupation.toLowerCase() && <small>BLS figures cover {occupation}</small>}
          <p>“{task.text}”</p>
          <a href={"https://www.onetonline.org/link/details/" + code}>O*NET task {task.id} · {task.date}</a>
        </li>)}
    </ol>}
    {matches.length > limit && <button className={s.more} type="button" onClick={() => setLimit(limit + 6)}>
      Show {Math.min(6, matches.length - limit)} more
    </button>}
    <details>
      <summary>What does this search cover?</summary>
      <p>JobsData searches English statements that O*NET marks as core tasks. We show one matching task per O*NET occupation, with exact phrases first. A shared task alone can’t establish that you qualify for another job. Employers may divide the work differently.</p>
      {library && <p>The search covers {library.coverage.statements.toLocaleString("en-US")} core task statements across {library.coverage.occupations} BLS occupations. Some occupations have no published core task in this edition.</p>}
      <p className={styles.source}>Task statements from <a href="https://www.onetcenter.org/db_releases.html">O*NET® 31.0</a>, U.S. Department of Labor, Employment and Training Administration, under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. JobsData groups the results and links them to BLS occupations. The department hasn’t reviewed or endorsed this search.</p>
    </details>
  </section>;
}
