"use client";

import { useState } from "react";
import styles from "./HomeEditorial.module.css";

export default function HeroWave() {
  const [paused, setPaused] = useState(false);
  return (
    <>
      <div className={styles.wave} aria-hidden="true" data-paused={paused}>
        <svg viewBox="0 0 460 260" preserveAspectRatio="none" focusable="false">
          <defs>
            <linearGradient id="cover-ink" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#514ce4" /><stop offset=".5" stopColor="#7864ed" /><stop offset="1" stopColor="#ce674f" />
            </linearGradient>
            <path id="cover-thread" className={styles.waveThread} d="M-18 175C58 187 87 54 168 66S280 222 352 167 392 42 485 59" />
          </defs>
          <g className={styles.waveLines} fill="none" stroke="url(#cover-ink)" strokeWidth=".85">
            {Array.from({ length: 18 }, (_, i) => (
              <use key={i} href="#cover-thread" transform={`translate(0 ${i * 2.8 - 23.8}) rotate(${i * .77 - 6.54} 230 130)`} />
            ))}
          </g>
        </svg>
      </div>
      <button type="button" className={styles.waveControl} aria-label={paused ? "Play background motion" : "Pause background motion"}
        title={paused ? "Play background motion" : "Pause background motion"} onClick={() => setPaused(!paused)}>
        <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
      </button>
    </>
  );
}
