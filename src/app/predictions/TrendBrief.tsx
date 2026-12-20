"use client";

import Link from "next/link";
import { useState } from "react";
import { hiringContext, latestDecline, payroll, payrollLimit } from "@/lib/early-career-evidence";
import rpsTracker from "@/data/rps-tracker.json";
import styles from "./TrendBrief.module.css";

const adoptionPoints = rpsTracker.series.filter(({ date }) =>
  ["Aug 2025", "May 2026", "Aug 2026"].includes(date),
);

// Each view uses published checkpoints from one source series.
// These are independent series with different populations and units.
const series = {
  employment: {
    label: "Early-career jobs",
    takeaway: `${latestDecline}% fewer young workers in November 2026`,
    measure: "Employment change from a year earlier for workers ages 22–25 in jobs where AI could do the most tasks.",
    dates: payroll.values.map(([month]) => month),
    values: payroll.values.map(([, drop]) => -drop),
    max: 5,
    ticks: ["−5%", "−2.5%", "0%"],
    direction: "left",
    color: "employment",
    meaning: `Stanford tracked the same U.S. employers for a year. The least-exposed jobs fell 1.3% for the same age group in November. All three bars use the December release. ${payrollLimit}`,
    attribution: "Stanford / ADP, December 2026",
    source: "https://digitaleconomy.stanford.edu/app/uploads/2026/12/AIEI_MU_Dec26.pdf",
    href: hiringContext,
    link: "What could explain the decline?",
  },
  adoption: {
    label: "AI use at work",
    takeaway: "4 in 10 workers used AI on the job",
    measure: "U.S. workers ages 18–64 who said they used generative AI at work.",
    dates: adoptionPoints.map(({ date }) => date),
    values: adoptionPoints.map(({ work }) => work),
    max: 50,
    ticks: ["0%", "25%", "50%"],
    direction: "right",
    color: "adoption",
    meaning: "Use fell from May to August 2026 but stayed above the previous August.",
    attribution: "Real-Time Population Survey · FRED",
    source: "https://fred.stlouisfed.org/series/RPSGENAIUSAGESHAREWORK",
    href: "/predictions/genai-work-adoption",
    link: "Explore AI use at work",
  },
} as const;

type View = keyof typeof series;
const views: View[] = ["employment", "adoption"];

function percent(n: number) {
  return (n < 0 ? "−" : "") + Math.abs(n) + "%";
}

export default function TrendBrief({ detail = false }: { detail?: boolean }) {
  const [view, setView] = useState<View>("employment");
  const [point, setPoint] = useState(2);
  const [hovered, setHovered] = useState<number | null>(null);
  const data = series[view];
  const shown = hovered ?? point;

  return (
    <section className={styles.brief} aria-labelledby="trend-brief-title">
      <div className={styles.toolbar}>
        <h2 id="trend-brief-title">{detail ? "Young workers on U.S. payrolls" : "What’s changing?"}</h2>
        {!detail && <div role="group" aria-label="Choose a trend" className={styles.switcher}>
          {views.map((key) => (
            <button key={key} type="button" aria-pressed={view === key} onClick={() => { setView(key); setPoint(2); setHovered(null); }}>
              {series[key].label}
            </button>
          ))}
        </div>}
      </div>
      <div className={styles.body}>
        <figure className={styles.figure} data-series={data.color} aria-labelledby="trend-measure">
          <figcaption id="trend-measure">{data.measure}</figcaption>
          <div className={styles.rows}>
            {data.values.map((value, i) => (
              <button type="button" key={data.dates[i]} aria-pressed={point === i} aria-label={`${data.dates[i]}: ${percent(value)}`} data-highlighted={shown === i} className={styles.row}
                onClick={() => setPoint(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(i); }} onPointerLeave={() => setHovered(null)}>
                <span>{data.dates[i]}</span>
                <span aria-hidden="true" className={styles.track} data-direction={data.direction}>
                  <span className={styles.bar} style={{ width: `${Math.abs(value) / data.max * 100}%` }} />
                </span>
                <strong>{percent(value)}</strong>
              </button>
            ))}
            <div className={styles.axis} aria-hidden="true">
              <span />
              <div>{data.ticks.map((tick) => <span key={tick}>{tick}</span>)}</div>
              <span />
            </div>
          </div>
          <p className={styles.caption}>
            <span aria-live="polite">{data.dates[point]}: <strong>{percent(data.values[point])}</strong></span>
            {" · "}<a href={data.source}>{data.attribution}</a>
          </p>
        </figure>
        <div className={styles.takeaway}>
          <h3>{data.takeaway}</h3>
          <p>{data.meaning}</p>
          {!detail && <Link href={data.href}>{data.link} <span aria-hidden="true">→</span></Link>}
        </div>
      </div>
    </section>
  );
}
