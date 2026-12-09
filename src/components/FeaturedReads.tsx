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
    "author": "The Budget Lab at Yale",
    "title": "AI Labor Market Tracker",
    "summary": "The December update, using October U.S. household-survey data, still finds no clear evidence of large-scale labor-market disruption linked to AI. Its measures of occupational change and outcomes for more- and less-exposed workers are useful checks on the sweeping claims. But a national dashboard is not a test of whether a particular employer hires fewer junior programmers. This is the big-picture baseline, not the last word on any one career path.",
    "date": "Dec 1",
    "url": "https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/"
  },
  {
    "author": "Lindsey Raymond & Eleanor Wiske Dillon",
    "title": "AI-Assisted Programming and Labor Demand",
    "summary": "Technical hiring was an estimated 29% lower after a year at firms induced to adopt GitHub Copilot by scheduled vendor reviews. The decline was concentrated in junior, coding-heavy roles; the authors found no detectable change in overall technical headcount or separations. It’s a working-paper estimate for those firms, not a 29% decline in U.S. tech jobs. Read it alongside Yale’s national data: a hiring slowdown in a particular part of the market can coexist with little visible change overall.",
    "date": "Nov 23",
    "url": "https://arxiv.org/abs/2611.31083"
  },
  {
    "author": "OECD",
    "title": "Adopting Artificial Intelligence: From technological promise to economic gains",
    "summary": "Getting faster at a task doesn’t automatically make a whole firm more productive. The OECD separates tested time savings from its modeled potential economy-wide gains and explains how adoption, workflow changes and bottlenecks can widen that gap. It also lays out ways to preserve entry routes into skilled work if firms hire fewer juniors, including apprenticeships, mentoring and work portfolios.",
    "date": "Dec 4",
    "url": "https://www.oecd.org/en/publications/2026/12/oecd-economic-outlook-volume-2026-issue-2_a0662bef/full-report/adopting-artificial-intelligence-from-technological-promise-to-economic-gains_0eaa0e7c.html"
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
