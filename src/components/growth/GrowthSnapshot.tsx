import Link from "next/link";
import { hiringFact, jobGainsFact } from "@/lib/jobs-and-hiring";
import { newFirmFact } from "@/lib/new-firms";
import s from "./GrowthSnapshot.module.css";

const readings = [
  { ...jobGainsFact, label: "Net job change", anchor: "jobs" },
  { ...hiringFact, label: "Hires", anchor: "hiring" },
  { value: newFirmFact.count, period: newFirmFact.period, label: "New employer firms", anchor: "firms" },
];

export default function GrowthSnapshot() {
  return (
    <section className={s.snapshot} aria-label="U.S. jobs and new businesses">
      <div className={s.top}>
        <h2>U.S. jobs and new businesses</h2>
        <Link href="/growth">See the charts →</Link>
      </div>
      <div className={s.stats}>
        {readings.map(({ value, label, period, anchor }) =>
          <Link key={anchor} href={"/growth#" + anchor}>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{period}</small>
          </Link>
        )}
      </div>
    </section>
  );
}
