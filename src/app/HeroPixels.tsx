"use client";

import { useEffect, useRef, useState } from "react";
import { graphPeriod, graphStill, paintGraph } from "./hero-pixel-scene";
import styles from "./HomeEditorial.module.css";

export default function HeroPixels() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef(.5);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let previous: number | undefined;
    let frame = 0;
    let lastDrawn = 0;
    let width = 0;
    let height = 0;

    function draw() {
      if (width && height) paintGraph(ctx!, motion.matches ? graphStill : clock.current, width, height);
    }

    function tick(time: number) {
      if (previous !== undefined) {
        clock.current = (clock.current + Math.min(time - previous, 95) / 1000) % graphPeriod;
      }
      previous = time;
      if (time - lastDrawn >= 32) {
        draw();
        lastDrawn = time;
      }
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      previous = undefined;
      lastDrawn = 0;
      draw();
      if (!paused && !motion.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function resize() {
      const box = el!.getBoundingClientRect();
      width = box.width;
      height = box.height;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      el!.width = Math.round(width * scale);
      el!.height = Math.round(height * scale);
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      draw();
    }

    const size = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    size.observe(el);
    intersection.observe(el);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    resize();
    sync();
    return () => {
      size.disconnect();
      intersection.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(frame);
    };
  }, [paused]);

  const action = paused ? "Play background motion" : "Pause background motion";
  return (
    <>
      <div className={styles.pixelField} data-hero-pixels data-paused={paused} aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <button type="button" className={styles.pixelControl} aria-label={action} title={action} onClick={() => setPaused((v) => !v)}>
        <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
      </button>
    </>
  );
}
