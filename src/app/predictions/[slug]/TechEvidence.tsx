"use client";

import { useEffect, useRef } from "react";
import type { HistoricalDataPoint, Source } from "@/lib/types";
import { StudyLink } from "./RelatedResearch";
import { COPILOT_PAPER, copilotQuarterlyHires, percentLabel } from "./copilot-hiring";
import styles from "./TechEvidence.module.css";

const scale = (value: number) => (value + 80) / 130 * 100;
const forecastDate = new Intl.DateTimeFormat("en-US", {month: "short", day: "numeric", year: "numeric", timeZone: "UTC"});

export function CopilotHiring() {
  const detail = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function openFromLink() {
      if (window.location.hash !== "#copilot-hiring" || !detail.current) return;
      detail.current.open = true;
      detail.current.scrollIntoView({block: "start"});
    }
    openFromLink();
    window.addEventListener("hashchange", openFromLink);
    return () => window.removeEventListener("hashchange", openFromLink);
  }, []);
  return (
    <details ref={detail} id="copilot-hiring" className={styles.details}>
      <summary>
        Copilot study: fewer technical hires, or no clear change?
        <small className="mt-2 block max-w-prose text-sm font-normal leading-relaxed text-[var(--muted)]">
          In the fourth quarter after a contract review, the estimate was 29% fewer technical hires. The 95% confidence interval spans 61% fewer to 9% more, so the study cannot rule out no change. It counted only quarters in which a firm made at least one technical hire.
        </small>
        <span>See the quarterly estimates and how they were calculated</span>
      </summary>
      <div className={styles.body}>
        <p>The researchers used scheduled software contract reviews to compare hiring with and without earlier Copilot adoption. They counted how many people firms hired only in quarters with at least one technical hire. They did not find a change in total technical headcount or departures.</p>
        <figure aria-labelledby="copilot-caption" className={styles.figure}>
          <figcaption id="copilot-caption"><strong>Estimated change in technical hires by quarter after review</strong><small>Only quarters with at least one technical hire · dot: estimate · line: 95% confidence interval</small></figcaption>
          <div className={styles.row} aria-hidden="true"><span />
            <div className={styles.axis}><span>−80%</span><span style={{left: scale(0) + "%"}}>0%</span><span>+50%</span></div><span />
          </div>
          {copilotQuarterlyHires.map(row => (
            <div className={styles.row} key={row.quarter} data-last={row.quarter === 4}>
              <span aria-hidden="true">Q{row.quarter}</span>
              <span className="sr-only">Quarter {row.quarter}: {percentLabel(row.estimate)}, 95% confidence interval {percentLabel(row.low)} to {percentLabel(row.high)}.</span>
              <div className={styles.track} aria-hidden="true">
                <span className={styles.zero} style={{left: scale(0) + "%"}} />
                <span className={styles.range} style={{left: scale(row.low) + "%", width: scale(row.high) - scale(row.low) + "%"}} />
                <span className={styles.dot} style={{left: scale(row.estimate) + "%"}} />
              </div>
              <strong aria-hidden="true">{percentLabel(row.estimate)}</strong>
            </div>
          ))}
        </figure>
        <p>How the math works: the study’s fourth-quarter estimate was −0.340 on a log scale. Converting it gives 0.71 times the comparison level, or about 29% fewer hires. That’s a model estimate, not a count of jobs lost.</p>
        <a href={COPILOT_PAPER}>Raymond &amp; Dillon · Table A.9 and §6.1.1</a>
      </div>
    </details>
  );
}

const forecastIds = new Set(["metaculus-labor-hub-2026", "metaculus-software-developers-dec-2026", "metaculus-software-2026-12-22"]);
export function isSoftwareForecast(point: HistoricalDataPoint) {
  return point.dataType === "projected" && !point.isProxy && point.sourceIds.length === 1
    && forecastIds.has(point.sourceIds[0]) && point.value >= 0 && point.value <= 20;
}

export function SoftwareForecastPlot({ points, sources, highlight }: {
  points: HistoricalDataPoint[]; sources: Source[]; highlight: (ids: string[]) => void;
}) {
  return <figure className={`${styles.figure} ${styles.vintages}`} aria-labelledby="software-forecast-caption">
    <figcaption id="software-forecast-caption"><strong>How the software jobs forecast changed</strong>
      <small>U.S. software and web developers, programmers and testers (SOC 15-1250) · employment in 2030 vs. 2025, all causes</small>
    </figcaption>
    <div className={styles.forecastRow} aria-hidden="true"><span/><div className={styles.forecastAxis}><span>−20%</span><span>−10%</span><span>0%</span></div><span/></div>
    {[...points].sort((a,b) => a.date.localeCompare(b.date)).map(point => {
      const source = sources.find(item => item.id === point.sourceIds[0]);
      return <div className={styles.forecastRow} key={point.date}>
        <time dateTime={point.date}>{forecastDate.format(new Date(point.date))}</time>
        <div className={styles.forecastTrack} aria-hidden="true"><span style={{width: point.value / 20 * 100 + "%"}} /></div>
        <strong>{point.value === 0 ? "0%" : "−" + point.value + "%"}</strong>
        {source && <div className={styles.forecastLink}><StudyLink source={source} highlight={highlight} /></div>}
      </div>;
    })}
    {points.some(p => p.date === "2026-12-22") && (
      <small>On December 22 the middle 50% of the forecast ranged from a 32.7% decline to a 4.4% increase. JobsData recorded a 6.9% decline on December 13. Metaculus now shows 7.4% for that date, so the exact change is uncertain.</small>
    )}
  </figure>;
}

export function HeadlineEvidence({ headline, highlight }: {
  headline: {value: number; label: string; context: string; source: Source};
  highlight: (ids: string[]) => void;
}) {
  const detail = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function openFromLink() {
      if (window.location.hash !== "#headline-evidence" || !detail.current) return;
      detail.current.open = true;
      detail.current.scrollIntoView({block: "start"});
    }
    openFromLink();
    window.addEventListener("hashchange", openFromLink);
    return () => window.removeEventListener("hashchange", openFromLink);
  }, []);
  return <details ref={detail} id="headline-evidence" className={styles.details}>
    <summary><strong>{String(headline.value).replace("-", "−")}%</strong> {headline.label}
      <span>What this number measures</span>
    </summary>
    <div className={styles.body}>
      <p>{headline.context}</p>
      {headline.source.id === "brynjolfsson-li-raymond-qje-2025" ? (
        <figure className={styles.headlineVisual} aria-label="Indexed productivity comparison, without AI 100, with AI 115">
          <figcaption>Cases resolved per hour, indexed to 100 without AI</figcaption>
          {[["Without AI", 100], ["With AI", 115]].map(([label, value]) => (
            <div key={label}><span>{label}</span><i aria-hidden="true"><b style={{width: Number(value) / 1.15 + "%"}} /></i><strong>{value}</strong></div>
          ))}
          <small>The bars show the relative difference, not actual case counts.</small>
        </figure>
      ) : headline.value >= 0 && headline.value <= 100 && (
        <figure className={styles.headlineVisual} aria-label={headline.value + " percent of the group described above"}>
          <figcaption>{headline.value} out of 100 in the group above</figcaption>
          <i aria-hidden="true"><b style={{width: headline.value + "%"}} /></i>
        </figure>
      )}
      <StudyLink source={headline.source} highlight={highlight} />
    </div>
  </details>;
}
