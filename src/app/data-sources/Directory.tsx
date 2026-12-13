"use client";

import { useState } from "react";
import Link from "next/link";
import type { Feed } from "@/lib/recurring-evidence";
import styles from "./directory.module.css";

const date = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", year: "numeric", day: "numeric" });
const stamp = (iso: string) => <time dateTime={iso}>{Number.isFinite(Date.parse(iso)) ? date.format(new Date(iso)) : "Unknown"}</time>;

export default function Directory({ feeds, intervals }: { feeds: Feed[]; intervals: Record<string, [string, number]> }) {
  const [query, setQuery] = useState("");
  const [frequency, setFrequency] = useState("");
  const [age, setAge] = useState<"" | "due" | "older">("");
  const words = query.trim().toLowerCase().split(/\s+/);
  const matches = feeds.filter(s => {
    const text = [s.id, s.publisher, s.name, s.topic, s.title, ...s.links.map(l => l.label)].join(" ").toLowerCase();
    return (!age || s[age]) && (!frequency || s.cadence === frequency) && words.every(w => text.includes(w));
  });
  return (
    <section className={styles.directory} aria-label="Recurring data sources">
      <div className={styles.filters}>
        <label>Search sources
          <input type="search" placeholder="Try payroll, Census or wages" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <label>Usual schedule
          <select value={frequency} onChange={e => setFrequency(e.target.value)}>
            <option value="">All schedules</option>
            {Object.entries(intervals).filter(([id]) => feeds.some(f => f.cadence === id)).map(([key,[label]]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label>Update status
          <select value={age} onChange={e => setAge(e.target.value as typeof age)}>
            <option value="">All sources</option>
            <option value="older">Older data ({feeds.filter(s => s.older).length})</option>
            <option value="due">Review due ({feeds.filter(s => s.due).length})</option>
          </select>
        </label>
      </div>
      <div className={styles.count}>
        <p role="status">{matches.length} of {feeds.length} sources · Newest first</p>
        <button disabled={!query && !frequency && !age} onClick={() => { setQuery(""); setFrequency(""); setAge(""); }}>Clear filters</button>
      </div>
      {!matches.length && <p>Try a different term or clear the filters to see all sources.</p>}
      {matches.map(s => (
        <article key={s.id} id={s.id} className={styles.row}>
          <div>
            <p className={styles.publisher}>{s.publisher}</p>
            <h2><a href={s.url}>{s.name}</a></h2>
            <p>{s.topic}</p>
            <p className={styles.reference}>{s.releaseUrl ? <a href={s.releaseUrl}>{s.title}{s.releaseUrl.endsWith(".xlsx") ? " (Excel)" : ""}</a> : s.title}</p>
            <details>
              <summary>Source type{s.links.length > 0 ? " and related pages" : ""}</summary>
              <Link href="/methodology#evidence-tiers">How we classify tier {s.tier}</Link>
              {s.links.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
            </details>
          </div>
          <div className={styles.dates}>
            <b>{intervals[s.cadence]?.[0] ?? "Schedule unknown"}</b>
            <p>{s.releaseUrl ? "Published" : "On file"} {stamp(s.recorded)}</p>
            {s.checked && s.checked >= s.recorded && <p>Checked {stamp(s.checked)}</p>}
            {(s.due || s.older) && <a href="#update-guide">{s.due ? "Review due" : "Older data · reviewed"}</a>}
          </div>
        </article>
      ))}
    </section>
  );
}
