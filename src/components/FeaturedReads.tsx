import LinkArrow from "@/components/LinkArrow";
import styles from "@/app/HomeEditorial.module.css";
import WeeklyEditorialNote from "@/components/WeeklyEditorialNote";
import { picksForWeek } from "@/lib/weekly-editorial";

export const featuredReadsWeek = "2026-12-13";

// Current edition; older picks remain in the weekly archive.
const articles = [
  {
    author: "Stanford Digital Economy Lab / ADP",
    title: "Young workers in AI-exposed jobs lost ground",
    summary: "At tracked employers, November payroll employment fell 4.2% for ages 22–25 in the most exposed jobs, versus 1.3% in the least exposed.",
    url: "https://digitaleconomy.stanford.edu/app/uploads/2026/12/AIEI_MU_Dec26.pdf",
  },
  {
    author: "The Budget Lab at Yale",
    title: "No clear broad U.S. labor market disruption yet",
    summary: "November household data still show no clear national shift tied to AI.",
    url: "https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/",
  },
  {
    author: "Anthropic Economic Research",
    title: "Productivity is growing faster in AI-exposed industries",
    summary: "The pattern spans 63 U.S. industries but does not isolate AI's contribution.",
    url: "https://www.anthropic.com/research/economic-index-december-2026-report",
  },
];

const featuredReads = picksForWeek(featuredReadsWeek, articles);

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
