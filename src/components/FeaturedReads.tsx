import LinkArrow from "@/components/LinkArrow";
import styles from "@/app/HomeEditorial.module.css";
import WeeklyEditorialNote from "@/components/WeeklyEditorialNote";

interface Article {
  author: string;
  title: string;
  summary: string;
  date: string;
  url: string;
  internal?: boolean;
  foundOn?: string;
}

export const featuredReadsWeek = "2026-12-06";

const articles: Article[] = [
  {
    "author": "David Frum with Erik Brynjolfsson · The Atlantic podcast",
    "title": "The Coming AI Jobs Shock",
    "summary": "Economist Erik Brynjolfsson explains why he’s optimistic about the U.S. economy and which industries could change most.",
    "date": "Dec 9",
    "url": "https://www.theatlantic.com/podcasts/2026/12/david-frum-show-erik-brynjolfsson-ai-jobs-shock/689718/",
    "foundOn": "2026-12-12"
  },
  {
    "author": "Manu Bhardwaj",
    "title": "Are young workers shifting away from AI-exposed jobs?",
    "summary": "In U.S. surveys, the share of workers in these jobs fell for ages 22–25 and rose for ages 35–49.",
    "date": "Nov 16",
    "url": "https://arxiv.org/abs/2612.08082",
    "foundOn": "2026-12-12"
  },
  {
    "author": "The Anthropic Institute",
    "title": "What half a million people want from AI",
    "summary": "Claude users who shared stories about work and money were more upbeat about their own experiences than about other people’s.",
    "date": "Dec 10",
    "url": "https://institute.anthropic.com/your-thoughts-on-ai/analysis/",
    "foundOn": "2026-12-12"
  },
  {
    "author": "Harvard Project on Workforce",
    "title": "Which training leads toward good jobs? The Workforce Almanac",
    "summary": "Fewer than half the programs Harvard studied train people for jobs that pay a living wage and are in demand.",
    "date": "Dec 9",
    "url": "https://pw.hks.harvard.edu/post/connecting-workforce-training-to-economic-opportunity-1",
    "foundOn": "2026-12-10"
  },
  {
    "author": "Molly Kinder",
    "title": "It’s Time to Build the Breakwater",
    "summary": "After interviewing workers in Buffalo, Molly Kinder asks who will create good jobs for people who retrain.",
    "date": "Dec 8",
    "url": "https://breakwaterinitiative.substack.com/p/its-time-to-build-the-breakwater",
    "foundOn": "2026-12-08"
  }
];

export default function FeaturedReads() {
  return (
    <>
      <WeeklyEditorialNote edition={featuredReadsWeek} />
      <ol className={styles.shelf}>
        {[...articles]
          .sort((a, b) => (b.foundOn ?? "").localeCompare(a.foundOn ?? ""))
          .map((a, i) => (
          <li key={a.url}>
            <a href={a.url} className={styles.read}>
              <span className={styles.readIndex} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className={styles.readTitle}>{a.title}</span>
                <span className={styles.readSummary}>{a.summary}</span>
                <span className={styles.readByline}>{a.author} · {a.date}</span>
              </span>
              <LinkArrow className={styles.readArrow} />
            </a>
          </li>
        ))}
      </ol>
    </>
  );
}
