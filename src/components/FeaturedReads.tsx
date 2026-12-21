import LinkArrow from "@/components/LinkArrow";
import styles from "@/app/HomeEditorial.module.css";
import WeeklyEditorialNote from "@/components/WeeklyEditorialNote";
import { picksForWeek } from "@/lib/weekly-editorial";

export const featuredReadsWeek = "2026-12-13";

// Current edition; older picks remain in the weekly archive.
const articles = [
  {
    author: "Gad Levanon / Burning Glass Institute",
    title: "AI-company jobs are concentrated outside the Midwest",
    summary: "The Midwest has one-fifth of white-collar jobs but one-tenth at classified AI companies in provisional profile data.",
    url: "https://gadlevanon.substack.com/p/ai-companies-are-skipping-the-midwest",
  },
  {
    author: "New York Fed",
    title: "AI-exposed workers are more worried about losing their jobs",
    summary: "Their perceived chance of losing their own job was almost 3 points higher in June 2026; this is not a layoff rate.",
    url: "https://libertystreeteconomics.newyorkfed.org/2026/12/ai-exposure-and-the-rise-of-labor-market-pessimism/",
  },
  {
    author: "Strada Institute",
    title: "Employers report mixed changes in junior hiring",
    summary: "44% of surveyed entry-level employers exploring AI report increased junior hiring; 11% report reductions. These are employer responses, not job counts.",
    url: "https://www.strada.org/stories/entry-level-hiring-in-the-ai-era-from-ai-agents-to-a-shifting-career-ladder",
  },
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
