"use client";

import { PlayIcon } from "@phosphor-icons/react/dist/ssr/Play";
import { PauseIcon } from "@phosphor-icons/react/dist/ssr/Pause";
import { useState, useEffect } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import type { TickerHeadline } from "@/lib/ticker-utils";
import styles from "@/app/HomeEditorial.module.css";

const CACHE_KEY = "ticker-headlines";
const CACHE_TTL = 3600000; // 1 hour in ms

function HeadlineItem({ headline, duplicate = false }: { headline: TickerHeadline; duplicate?: boolean }) {
  let timeAgo = "";
  try {
    timeAgo = formatDistanceToNowStrict(new Date(headline.pubDate), { addSuffix: true });
  } catch {
    // An undated headline is still readable.
  }
  return (
    <span className={styles.wireItem}>
      <span className={styles.wireSource}>{headline.source}{timeAgo ? ` · ${timeAgo}` : ""}</span>
      {duplicate ? <span>{headline.title}</span> : (
        <a href={headline.link} target="_blank" rel="noopener noreferrer">{headline.title}</a>
      )}
    </span>
  );
}

export default function NewsTicker() {
  const [headlines, setHeadlines] = useState<TickerHeadline[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    async function loadHeadlines() {
      // Check sessionStorage cache first
      try {
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < CACHE_TTL && data?.length > 0) {
            setHeadlines(data);
            setLoaded(true);
            return;
          }
        }
      } catch {
        // sessionStorage unavailable (SSR or private mode)
      }

      // Fetch from API
      try {
        const res = await fetch("/api/ticker");
        if (!res.ok) throw new Error("Ticker fetch failed");
        const json = await res.json();
        const data = json.headlines || [];
        setHeadlines(data);

        // Cache in sessionStorage
        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ data, timestamp: Date.now() })
          );
        } catch {
          // sessionStorage full or unavailable
        }
      } catch {
        // Silently fail - ticker just stays empty
      } finally {
        setLoaded(true);
      }
    }

    loadHeadlines();
  }, []);

  return (
    <div className={styles.wire}>
      <span className={styles.wireLabel}>In the news</span>
      <div className={styles.wireWindow} data-paused={paused}>
        {headlines.length ? (
          <div className={styles.wireTrack}>
            <div className={styles.wireCopy}>
              {headlines.map((h) => <HeadlineItem key={h.id} headline={h} />)}
            </div>
            <div className={styles.wireDuplicate} aria-hidden="true">
              {headlines.map((h) => <HeadlineItem key={h.id} headline={h} duplicate />)}
            </div>
          </div>
        ) : (
          <span className={styles.wireItem}>
            {loaded ? <a className={styles.textLink} href="#research-brief">Top reads</a> : "Loading headlines…"}
          </span>
        )}
      </div>
      {headlines.length > 0 && (
        <button className={styles.wireControl} type="button" aria-label={paused ? "Play headlines" : "Pause headlines"} onClick={() => setPaused(!paused)}>
          {paused ? <PlayIcon size={16} weight="fill" aria-hidden="true" /> : <PauseIcon size={16} weight="fill" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
