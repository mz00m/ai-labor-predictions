import type registry from "@/data/confirmed-sources.json";

type Source = {
  id: keyof typeof registry.sources;
  label: string;
};

type Update = {
  title: string;
  text: string;
  source: Source;
};

export type WeeklyReport = {
  date: string;
  headline: string;
  summary: string;
  comparison: {
    measure: string;
    values: readonly [period: string, percent: number][];
    source: Source;
    table?: { url: string; label: string };
  };
  updates: readonly Update[];
  watch: { text: string; href: string; label: string };
};

// Prepend one reviewed issue per completed week, dated the Saturday it ends.
// Keep the original figures here so later revisions don't rewrite old issues.
// Only include releases from that Sunday–Saturday window. Label data periods separately.
export const weeklyReports: readonly WeeklyReport[] = [
  {
    date: "2026-12-12",
    headline: "Nearly 6 in 10 businesses on Ramp paid for AI in November.",
    summary: "A year earlier, fewer than half did. Ramp tracks payments, so it can’t tell us how many employees use the tools.",
    comparison: {
      measure: "U.S. businesses on Ramp that paid for AI",
      values: [["Nov 2025", 44.3], ["Oct 2026", 56.7], ["Nov 2026", 57.8]],
      source: { id: "ramp-ai-index-dec-2026", label: "Ramp AI Index" },
      table: { url: "https://fred.stlouisfed.org/data/RAMPAIALL", label: "Monthly data at FRED" },
    },
    updates: [
      {
        title: "Business applications rose",
        text: "The U.S. received 513,508 business applications in November, up 2.5% in a month. Census expects 27,360 to start paying employees within a year.",
        source: { id: "census-bfs-nov-2026", label: "Census Bureau" },
      },
      {
        title: "Which training leads to a good job?",
        text: "Harvard found that 46% of registered apprenticeship programs train people for jobs that are in demand and pay above a living wage in their state.",
        source: { id: "harvard-workforce-almanac-2026-v3", label: "Harvard Workforce Almanac" },
      },
      {
        title: "U.S. workers produced more per hour",
        text: "From July to September 2026, output per hour at nonfarm businesses was 2.4% higher than a year earlier. AI’s role is unclear.",
        source: { id: "bls-productivity-q3-2026-revised", label: "Bureau of Labor Statistics" },
      },
    ],
    watch: {
      text: "Are more workers using AI on the job as more companies pay for it?",
      href: "/predictions/genai-work-adoption",
      label: "See what workers report",
    },
  },
  {
    date: "2026-12-05",
    headline: "More job ads mention training.",
    summary: "On Indeed, U.S. ads were more than twice as likely to mention on-the-job training in mid-2026 as in 2018.",
    comparison: {
      measure: "U.S. job ads on Indeed that mention on-the-job training",
      values: [["2018", 3.2], ["2024 peak", 8.4], ["Mid-2026", 8]],
      source: { id: "indeed-training-ai-exposure-2026", label: "Indeed Hiring Lab" },
    },
    updates: [
      {
        title: "Hiring held steady",
        text: "U.S. employers hired 5.4 million people in October, about as many as in September. They had 7.7 million openings at the end of October.",
        source: { id: "bls-jolts-oct-2026", label: "U.S. job openings and hires (PDF)" },
      },
      {
        title: "Manufacturing added 13,000 jobs",
        text: "U.S. manufacturing added 13,000 jobs in November. Across all industries, nonfarm payrolls barely changed, down 6,000 jobs.",
        source: { id: "bls-employment-situation-nov-2026", label: "U.S. jobs report" },
      },
    ],
    watch: {
      text: "Will employers fill more of those openings? The next hiring report covers November.",
      href: "/predictions/labor-market-watch",
      label: "Compare hiring and layoffs",
    },
  },
  {
    date: "2026-11-28",
    headline: "AI appeared in nearly 8% of U.S. job ads on Indeed.",
    summary: "That’s more than double the 2022 peak. A mention can mean an employer wants someone to use AI or someone to build it.",
    comparison: {
      measure: "Share of U.S. job ads on Indeed that mention AI",
      values: [["2022 peak", 3.3], ["Nov 2026", 7.8]],
      source: { id: "indeed-ai-tracker-2026-11", label: "Indeed Hiring Lab" },
    },
    updates: [
      {
        title: "Some employers held off on hiring",
        text: "Anthropic interviewed people at 58 U.S. companies that use its products. At two-thirds of those companies, people said AI had slowed hiring. Ten companies reported more hiring because of AI.",
        source: { id: "anthropic-working-with-ai-2026", label: "Anthropic interviews" },
      },
    ],
    watch: {
      text: "Do jobs that ask for AI skills also offer higher pay?",
      href: "/predictions/high-skill-wage-premium",
      label: "Compare pay offers",
    },
  },
  {
    date: "2026-11-21",
    headline: "Young workers lost ground in jobs AI could change most.",
    summary: "At the U.S. firms Stanford tracked, employment among 22–25-year-olds in the most AI-exposed jobs fell 4.2% from October 2025 to October 2026. Employment fell in every age group under 35. The data can’t isolate AI’s role.",
    comparison: {
      measure: "Drop in employment from a year earlier for those workers",
      values: [["Apr 2026", 3.3], ["Sep 2026", 3.5], ["Oct 2026", 4.2]],
      source: { id: "stanford-del-indicators-november-2026", label: "Stanford and ADP (PDF)" },
    },
    updates: [
      {
        title: "Job ads favored experienced workers",
        text: "From January 2025 to September 2026, Indeed saw 19.2% more ads for senior roles and about 4% fewer for entry-level roles.",
        source: { id: "indeed-glassdoor-experience-wanted-2026", label: "Indeed and Glassdoor" },
      },
    ],
    watch: {
      text: "Will the gap narrow as employers hire their next group of graduates?",
      href: "/predictions/early-career-employment-decline",
      label: "Follow early-career jobs",
    },
  },
];

export const latestReport = weeklyReports[0];

export function getWeeklyReport(date: string) {
  return weeklyReports.find((report) => report.date === date);
}

export function weeklyDate(date: string, short = false) {
  return new Date(date + "T12:00:00Z").toLocaleDateString("en-US", {
    month: short ? "short" : "long", day: "numeric", year: short ? undefined : "numeric", timeZone: "UTC",
  });
}
