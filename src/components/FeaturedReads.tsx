import LinkArrow from "@/components/LinkArrow";
import styles from "@/app/HomeEditorial.module.css";
import WeeklyEditorialNote from "@/components/WeeklyEditorialNote";
import { curatedPicks, currentFeaturedWeek } from "@/lib/weekly-editorial";

export const featuredReadsWeek = currentFeaturedWeek;

// Current edition; older picks remain in the weekly archive.
const featuredReads = curatedPicks(featuredReadsWeek);

export default function FeaturedReads() {
  return (
    <>
      <WeeklyEditorialNote edition={featuredReadsWeek} />
      <ol className={styles.shelf}>
        {featuredReads.map((a, i) => (
          <li key={a.url}>
            <a href={a.url} className={styles.read}>
              <span className={styles.readIndex} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className={styles.readTitle}>{a.title}</span>
                <span className={styles.readSummary}>{a.summary}</span>
                <span className={styles.readByline}>
                  {a.author} · <time dateTime={a.date}>{new Date(a.date).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}</time>
                </span>
              </span>
              <LinkArrow className={styles.readArrow} />
            </a>
          </li>
        ))}
      </ol>
    </>
  );
}
