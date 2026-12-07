"use client";

import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./HomeEditorial.module.css";

const HeroMotionContext = createContext({ paused: false, toggle: () => {} });
const words = ["work", "skills", "jobs", "hiring", "opportunity", "firms", "us", "work"];

export function HeroMotion({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  return <HeroMotionContext.Provider value={{ paused, toggle: () => setPaused(value => !value) }}>
    {children}
  </HeroMotionContext.Provider>;
}

export const useHeroMotion = () => useContext(HeroMotionContext);

export function HeadlineWord() {
  const { paused } = useHeroMotion();
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduced(motion.matches);
    const syncVisibility = () => setHidden(document.hidden);
    syncMotion();
    syncVisibility();
    motion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (paused || reduced || hidden || index >= words.length - 1) return;
    const timer = window.setTimeout(() => setIndex(index + 1), index === 0 ? 2100 : 1750);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduced, hidden]);

  const word = reduced ? words[0] : words[index];
  return (
    <span className={styles.headlineEnding} aria-hidden="true" data-headline-motion data-paused={paused}>
      <em className={styles.headlineSizer}>opportunity?</em>
      <em className={styles.headlineWord} key={word} data-turn={index > 0 && !reduced}>
        {[...word].map((letter, i) => (
          <span key={i} style={{ "--flap-delay": `${i * 21}ms` } as CSSProperties}>{letter}</span>
        ))}?
      </em>
    </span>
  );
}
