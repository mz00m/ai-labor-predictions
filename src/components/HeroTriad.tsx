import Link from "next/link";
import styles from "@/app/HomeEditorial.module.css";

const readings = [
  { key: "work", metric: "+15%", label: "Issues resolved per hour", scope: "AI-assisted support agents • one study", source: "Read the study", href: "https://doi.org/10.1093/qje/qjae044" },
  { key: "start", metric: "−4.2%", label: "Early-career payroll employment", scope: "Ages 22–25 in the most AI-exposed jobs • Oct. 2026 vs. a year earlier", source: "Compare early-career studies", href: "/predictions/early-career-employment-decline" },
  { key: "whole", metric: "?", label: "Nationwide job losses linked to AI", scope: "No clear signal in Yale’s tracker • through Oct. 2026", source: "See the national tracker", href: "https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/" },
] as const;

export default function HeroTriad() {
  return (
    <div className={styles.readings} aria-label="Three different measures, not one scale">
      {readings.map((r, i) => (
        <Link key={r.key} href={r.href} className={styles.instrument} data-signal={r.key} aria-label={`${r.metric} ${r.label}. ${r.scope}. ${r.source}.`}>
          <span className={styles.instrumentKey}><span>0{i+1}</span><span aria-hidden="true">↗</span></span>
          <strong className={styles.metric}>{r.metric}</strong>
          <span className={styles.metricGhost} aria-hidden="true">{r.metric}</span>
          <span className={styles.metricLabel}>{r.label}</span>
          <span className={styles.metricScope}>{r.scope}</span>
        </Link>
      ))}
    </div>
  );
}
