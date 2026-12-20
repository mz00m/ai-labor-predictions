import type { ForecastVintage } from "./forecast-history";
import styles from "./TechEvidence.module.css";

const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function ForecastHistory({ label, points }: { label: string; points: ForecastVintage[] }) {
  const max = Math.max(1, Math.ceil(Math.max(...points.map(p => Math.abs(p.value)))));
  const sorted = [...points].sort((a,b) => a.date.localeCompare(b.date));
  const latest = sorted.at(-1);
  return (
    <figure className={`${styles.figure} ${styles.vintages}`} id="forecast-history">
      <figcaption><strong>How the forecast changed</strong>
        <small>{label} in 2030 vs. 2025 · Metaculus forecasts, all causes</small>
      </figcaption>
      {sorted.map(p => <div className={styles.forecastRow} key={p.date}>
        <time dateTime={p.date}>{date.format(new Date(p.date))}</time>
        <div className={styles.forecastTrack} aria-hidden="true"><span style={{ width: Math.abs(p.value) / max * 100 + "%" }} /></div>
        <strong>{p.value.toFixed(1).replace("-", "−")}%</strong>
      </div>)}
      {latest?.note && <small>{latest.note}</small>}
      <small><a href={latest?.url}>Current Metaculus forecast ↗</a> · Earlier values are saved snapshots.</small>
    </figure>
  );
}
