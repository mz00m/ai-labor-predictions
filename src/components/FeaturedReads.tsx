import LinkArrow from "@/components/LinkArrow";
import styles from "@/app/HomeEditorial.module.css";
import WeeklyEditorialNote from "@/components/WeeklyEditorialNote";
import { picksForWeek } from "@/lib/weekly-editorial";

export const featuredReadsWeek = "2026-12-06";

// Keep the five picks in editorial order. The archive supplies publication dates.
const articles = [
  {
    author: "David Frum with Erik Brynjolfsson · The Atlantic podcast",
    title: "The Coming AI Jobs Shock",
    summary: "Economist Erik Brynjolfsson explains why he’s optimistic about the U.S. economy and which industries could change most.",
    url: "https://www.theatlantic.com/podcasts/2026/12/david-frum-show-erik-brynjolfsson-ai-jobs-shock/689718/",
  },
  {
    author: "Willian Wistuba Melo da Cunha",
    title: "Where did hiring grow fastest in Brazil?",
    summary: "From 2022 to 2026, formal hiring grew 18% in jobs least exposed to AI and 2% in the most exposed. The gap may have started before ChatGPT.",
    url: "https://zenodo.org/records/25044934",
  },
  {
    author: "The Anthropic Institute",
    title: "What half a million people want from AI",
    summary: "Claude users who shared stories about work and money were more upbeat about their own experiences than about other people’s.",
    url: "https://institute.anthropic.com/your-thoughts-on-ai/analysis/",
  },
  {
    author: "Harvard Project on Workforce",
    title: "Which training leads toward good jobs? The Workforce Almanac",
    summary: "Fewer than half the programs Harvard studied train people for jobs that pay a living wage and are in demand.",
    url: "https://pw.hks.harvard.edu/post/connecting-workforce-training-to-economic-opportunity",
  },
  {
    author: "Molly Kinder",
    title: "It’s Time to Build the Breakwater",
    summary: "After interviewing workers in Buffalo, Molly Kinder asks who will create good jobs for people who retrain.",
    url: "https://breakwaterinitiative.substack.com/p/its-time-to-build-the-breakwater",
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
