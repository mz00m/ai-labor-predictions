"use client";

import { useState } from "react";
import {
  companyHighlights, companyId, companyTopics, findCompanies, hiringStages,
  type CompanyTopic, type HiringStage,
} from "@/lib/company-evidence";
import styles from "./Companies.module.css";

const dateLabel = new Intl.DateTimeFormat("en-US", {
  year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
});

export default function CompanyReports() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<CompanyTopic>();
  const [stage, setStage] = useState<HiringStage>();
  const results = findCompanies(query, topic, stage);

  function changeTopic(next?: CompanyTopic) {
    setTopic(next);
    setStage(undefined);
  }

  function reset() {
    setQuery("");
    changeTopic();
  }

  return (
    <section aria-label="Company reports">
      <nav aria-label="Featured company reports" className={styles.highlights}>
        {companyHighlights.map(item => (
          <a href={"#" + companyId(item.company)} key={item.topic} onClick={reset}>
            <span>{item.topic} <span aria-hidden="true">↓</span></span>
            {item.text}
          </a>
        ))}
      </nav>
      <div role="search" className={styles.search}>
        <label htmlFor="company-search" className="sr-only">Search companies, industries or tasks</label>
        <input
          id="company-search"
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Company, industry or task"
          aria-controls="company-results"
        />
        <div className={styles.filters} role="group" aria-label="Filter by topic">
          {[undefined, ...companyTopics].map(option => (
            <button key={option ?? "all"} type="button" aria-pressed={topic === option}
              onClick={() => changeTopic(option)}>
              {option ?? "All"}
            </button>
          ))}
        </div>
        {topic === "Hiring" && (
          <label className={styles.stage}>
            Hiring status
            <select value={stage ?? ""} onChange={e => setStage(hiringStages.find(s => s === e.target.value))}>
              <option value="">All hiring reports</option>
              {hiringStages.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
        )}
      </div>
      <div className={styles.status}>
        <span role="status">{results.length} {results.length === 1 ? "company" : "companies"} · Latest reports first</span>
        {(query || topic) && (
          <button type="button" onClick={reset}>Reset</button>
        )}
      </div>
      <div id="company-results">
        {results.length === 0 && <p>No matches. Try a broader search or clear the filters.</p>}
        {results.map(row => (
          <article key={row.company} className={styles.row} id={companyId(row.company)} tabIndex={-1}>
            <header>
              <h2>{row.company}</h2>
              <span>{row.sector}</span>
              {row.hiring && topic === "Hiring" && <strong className={styles.stageLabel}>{row.hiring}</strong>}
            </header>
            <div>
              <p className={styles.finding}>{row.finding}</p>
              <p>{row.context}</p>
              <ul className={styles.sources} aria-label={row.company + " sources"}>
                {row.sources.map(source => (
                  <li key={source.url}>
                    <a href={source.url}>{source.label}</a>
                    <time dateTime={source.date}>{dateLabel.format(new Date(source.date))}</time>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
