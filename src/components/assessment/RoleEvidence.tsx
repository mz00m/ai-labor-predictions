"use client";

import { useState } from "react";
import { Article } from "@/components/jobs/CareerContext";
import styles from "@/components/jobs/CareerContext.module.css";

type Catalog = typeof import("@/lib/assessment/occupation-reading");
type Choice = ReturnType<Catalog["findReadingOptions"]>["options"][number];
const link = "text-[var(--accent-text)] font-semibold underline underline-offset-4";

// Keying by title drops any previous selection, even if a slow import
// finishes after the visitor edits their title. No query goes to a server.
export default function RoleEvidence({ title }: { title: string }) {
  return title.trim() ? <Preview key={title} title={title} /> : null;
}

function Preview({ title }: { title: string }) {
  const [catalog, setCatalog] = useState<Catalog>();
  const [choices, setChoices] = useState<Choice[]>([]);
  const [selected, setSelected] = useState<Choice>();
  const [state, setState] = useState<"idle" | "loading" | "open" | "error">("idle");

  async function show() {
    setState("loading");
    try {
      const data = await import("@/lib/assessment/occupation-reading");
      const { options, exact } = data.findReadingOptions(title);
      setCatalog(data);
      setChoices(options);
      setSelected(exact ? options[0] : undefined);
      setState("open");
    } catch {
      setState("error");
    }
  }

  const result = selected && catalog?.occupationReading(selected.code, selected.specialty);
  return (
    <div className="mt-2">
      <button type="button" aria-expanded={state === "open"} aria-disabled={state === "loading"}
        onClick={() => {
          if (state === "open") setState("idle");
          else if (state !== "loading") void show();
        }} className={link + " min-h-11 text-left"}>
        {state === "open" ? "Hide industry news" : state === "loading" ? "Finding occupations…" : "See industry news for this role"}
      </button>
      <div aria-live="polite">
        {state === "error" && <p>We couldn’t load the readings. Try again or continue with your plan.</p>}
        {state === "open" && !selected && (choices.length ? (
          <div className="mb-3">
            <p className="mb-1 text-sm text-gray-600">Choose a guide to read. Your own title stays as entered.</p>
            <div className="max-h-64 overflow-auto">
              {choices.map(choice => (
                <button key={choice.href} type="button" onClick={() => setSelected(choice)}
                  className="block min-h-11 w-full border-b border-gray-200 px-1 py-2 text-left font-medium text-[var(--accent-text)] hover:underline focus-visible:outline-offset-[-3px]">
                  {choice.title}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p>No matching guide. Try a shorter title, <a href="/jobs" className={link} target="_blank" rel="noreferrer">browse occupations</a> or continue with your own title.</p>
        ))}
        {state === "open" && selected && result && (
          <section className={styles.section + " !mt-1 text-base leading-relaxed text-gray-700"}>
            <h2 className="text-lg font-semibold text-gray-900">{selected.title}</h2>
            <p className="mb-4 mt-1 text-sm text-gray-600">
              {result.inherited && "This reading covers the wider occupation. "}
              Examples may come from a different industry or country.
            </p>
            <Article item={result.item} newTab />
            {result.item.lead === "robotics" && <p className={styles.note}>
              Found through Legate-Yang and Massenkoff’s <a target="_blank" rel="noreferrer" href="https://www.anthropic.com/research/what-work-can-robots-do">research on robots at work</a>.
            </p>}
            <div className={styles.ask}>
              <h3>A question to ask at work</h3>
              <p>{result.question}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <a className={styles.directory} target="_blank" rel="noreferrer" href={selected.href}>Open the full occupation guide<span className="sr-only"> in a new tab</span></a>
              {choices.length > 1 && <button type="button" className={link + " min-h-11 text-sm"} onClick={() => setSelected(undefined)}>Choose another guide</button>}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
