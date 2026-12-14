"use client";

import { useEffect, useRef } from "react";
import type { HistoricalDataPoint, Source } from "@/lib/types";
import { StudyLink } from "./RelatedResearch";
import { COPILOT_PAPER, copilotQuarterlyHires, percentLabel } from "./copilot-hiring";
import styles from "./TechEvidence.module.css";

const scale = (value: number) => (value + 80) / 130 * 100;
const month = new Intl.DateTimeFormat("en-US", {month: "short", year: "numeric", timeZone: "UTC"});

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
  const last = copilotQuarterlyHires.at(-1)!;
  return (
    <details ref={detail} id="copilot-hiring" className={styles.details}>
      <summary><strong>{percentLabel(last.estimate)}</strong> estimated change in quarterly tech hiring <span>See how the study got this number</span></summary>
      <div className={styles.body}>
        <p>Among firms whose scheduled contract reviews brought GitHub Copilot adoption forward, the study estimated 29% fewer technical hires in the fourth quarter after review than without adoption. It counts how many people firms hired in quarters when they hired at least one technical worker, not whether they hired anyone. The study detected no change in total technical headcount or departures.</p>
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
        <p>At one year, the interval runs from <strong>61% fewer to 9% more hires</strong>. It includes no change, so −29% is a rough estimate, not a precise count.</p>
        <a href={COPILOT_PAPER}>Raymond &amp; Dillon · Table A.9 and §6.1.1</a>
      </div>
    </details>
  );
}

const forecastIds = new Set(["metaculus-labor-hub-2026", "metaculus-software-developers-dec-2026"]);
export function isSoftwareForecast(point: HistoricalDataPoint) {
  return point.dataType === "projected" && !point.isProxy && point.sourceIds.length === 1
    && forecastIds.has(point.sourceIds[0]) && point.value >= 0 && point.value <= 20;
}

export function SoftwareForecastPlot({ points, sources, highlight }: {
  points: HistoricalDataPoint[]; sources: Source[]; highlight: (ids: string[]) => void;
}) {
  return <figure className={styles.figure} aria-labelledby="software-forecast-caption">
    <figcaption id="software-forecast-caption"><strong>How the software jobs forecast changed</strong>
      <small>Forecast U.S. software developer jobs in 2030 vs. 2025 · all causes, not observed job losses</small>
    </figcaption>
    <div className={styles.forecastRow} aria-hidden="true"><span/><div className={styles.forecastAxis}><span>−20%</span><span>−10%</span><span>0%</span></div><span/></div>
    {[...points].sort((a,b) => a.date.localeCompare(b.date)).map(point => {
      const source = sources.find(item => item.id === point.sourceIds[0]);
      return <div className={styles.forecastRow} key={point.date}>
        <time dateTime={point.date}>{month.format(new Date(point.date))}</time>
        <div className={styles.forecastTrack} aria-hidden="true"><span style={{width: point.value / 20 * 100 + "%"}} /></div>
        <strong>{point.value === 0 ? "0%" : "−" + point.value + "%"}</strong>
        {source && <div className={styles.forecastLink}><StudyLink source={source} highlight={highlight} /></div>}
      </div>;
    })}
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
