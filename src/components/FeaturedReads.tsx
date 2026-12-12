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
    "summary": "Why is Stanford economist Erik Brynjolfsson optimistic about AI even as some workers face a harder path into a career? David Frum asks which sectors could see the biggest changes.",
    "date": "Dec 9",
    "url": "https://www.theatlantic.com/podcasts/2026/12/david-frum-show-erik-brynjolfsson-ai-jobs-shock/689718/",
    "foundOn": "2026-12-12"
  },
  {
    "author": "Manu Bhardwaj",
    "title": "Are young workers shifting away from AI-exposed jobs?",
    "summary": "In U.S. household surveys, workers aged 22–25 shifted toward less AI-exposed occupations compared with workers aged 35–49. The result is inconclusive when the comparison group is 50–64. The study measures where people work and cannot establish whether AI changed hiring.",
    "date": "Nov 16",
    "url": "https://arxiv.org/abs/2612.08082",
    "foundOn": "2026-12-12"
  },
  {
    "author": "The Anthropic Institute",
    "title": "What half a million people want from AI",
    "summary": "Claude users described their own economic experiences with AI more positively than those of people around them. Of 22,285 stories about the speaker’s own circumstances, 76% were positive. Of 9,062 stories about others, 82% were negative. These are stories from volunteers, so the percentages can’t tell us how many workers gained or lost jobs.",
    "date": "Dec 10",
    "url": "https://institute.anthropic.com/your-thoughts-on-ai/analysis/",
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
              <LinkArrow className={styles.readArrow} />
            </a>
          </li>
        ))}
      </ol>
    </>
  );
}
