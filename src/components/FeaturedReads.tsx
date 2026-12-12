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
    "summary": "Why is Stanford economist Erik Brynjolfsson optimistic about AI even as some workers face a harder path into a career? David Frum asks which sectors could see the biggest changes.",
    "date": "Dec 9",
    "url": "https://www.theatlantic.com/podcasts/2026/12/david-frum-show-erik-brynjolfsson-ai-jobs-shock/689718/",
    "foundOn": "2026-12-12"
  },
  {
    "author": "Harvard Project on Workforce",
    "title": "Which training leads toward good jobs? The Workforce Almanac",
    "summary": "Fewer than half of programs in each of three U.S. training systems point to occupations that meet both a living-wage and a demand benchmark. These are training targets, not graduate outcomes.",
    "date": "Dec 9",
    "url": "https://pw.hks.harvard.edu/post/connecting-workforce-training-to-economic-opportunity-1",
    "foundOn": "2026-12-10"
  },
  {
    "author": "Molly Kinder",
    "title": "It’s Time to Build the Breakwater",
    "summary": "Interviews with Buffalo workers frame a case for shaping what kinds of jobs AI helps create, not just retraining people after jobs disappear.",
    "date": "Dec 8",
    "url": "https://breakwaterinitiative.substack.com/p/its-time-to-build-the-breakwater",
    "foundOn": "2026-12-08"
  },
  {
    "author": "Arjun Ramani & Whitney Zhang",
    "title": "Adversarial Hiring",
    "summary": "AI can make the first job harder to get without replacing the work: when résumés became harder to distinguish, firms in some occupations leaned more on referrals and experience.",
    "date": "Dec 7",
    "url": "https://whitneyzhang.com/research/",
    "foundOn": "2026-12-07"
  },
  {
    "author": "World Economic Forum",
    "title": "The Future of Jobs Report 2027",
    "summary": "Employers project a net gain of 89 million jobs worldwide by 2032 across five broad trends, not from AI alone. Chapter 4 maps where skills from declining roles transfer and where the closest matches are also expected to shrink. These are modeled pathways and employer expectations, not observed moves or promises of openings.",
    "date": "Dec 3",
    "url": "https://www.weforum.org/publications/the-future-of-jobs-report-2027"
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
                <span className={styles.readByline}>{a.author} · {a.date}</span>
              </span>
              <span className={styles.readArrow} aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ol>
    </>
  );
}
