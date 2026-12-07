import styles from "@/app/HomeEditorial.module.css";
import WeeklyEditorialNote from "@/components/WeeklyEditorialNote";

interface Article {
  author: string;
  title: string;
  summary: string;
  date: string;
  url: string;
  internal?: boolean;
}

export const featuredReadsWeek = "2026-12-06";

const articles: Article[] = [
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
    "author": "Financial Times",
    "title": "Economists study AI’s effect on labour. Now it is coming for their jobs",
    "summary": "Economists are testing their own labor-market theories on themselves. Jonathan Portes says an analysis he previously hired a part-time researcher to do could be updated with AI in weeks. Claudia Sahm argues that junior colleagues still notice weak ideas and help reach new audiences. This is reporting, not a hiring estimate. Its best question is what happens to the apprenticeship when senior people can do more of the junior work themselves.",
    "date": "Dec 5",
    "url": "https://www.ft.com/content/3466afbc-a801-4513-8e3a-bf05690cd7da"
  },
  {
    "author": "World Economic Forum",
    "title": "The Future of Jobs Report 2027",
    "summary": "Employers project a global net gain of 89 million jobs by 2032 across five major trends. In the same model, AI alone accounts for about 400,000 net new jobs, with much larger gains and losses underneath. These are employer expectations, not observed jobs. The report’s most useful addition is its map of plausible paths from declining occupations into growing ones.",
    "date": "Dec 3",
    "url": "https://www.weforum.org/publications/the-future-of-jobs-report-2027"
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
        {articles.map((a, i) => (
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
