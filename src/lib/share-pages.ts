import { shareMetadata } from "./share-metadata";

// Keep each page’s social preview and document metadata in sync.
export const sharePages = {
  "/": {
    title: "What does AI mean for your career?",
    description: "Explore your career outlook, compare pay and skills, and read what people in your field are learning about AI.",
    section: "",
  },
  "/about": {
    title: "Why I built JobsData",
    description: "Matt Zieger on the research behind JobsData, who it’s for and how his ChatGPT Dot keeps it up to date.",
    section: "About",
  },
  "/assessment": {
    title: "Get a personal AI action plan",
    description: "Choose a task to try with AI and get a free plan for checking the results.",
    section: "Tools",
  },
  "/assessment/methodology": {
    title: "How the AI action plan works",
    description: "See how JobsData estimates time savings, selects tools and handles your information.",
    section: "Methodology",
  },
  "/assessment/start": {
    title: "Start your AI assessment",
    description: "Describe your role and everyday tasks to get a plan for trying AI at work.",
    section: "Tools",
  },
  "/companies": {
    title: "AI and jobs by company",
    description: "Compare hiring, job cuts and startup launches in company filings and announcements.",
    section: "Companies",
  },
  "/compare": {
    title: "Compare research charts",
    description: "View up to four charts about AI, jobs and pay side by side.",
    section: "Research",
  },
  "/data-sources": {
    title: "Data sources and update dates",
    description: "Check the surveys, payroll records and publication dates behind the numbers.",
    section: "Research",
  },
  "/demand-elasticity": {
    title: "If prices fall, will people buy more?",
    description: "Try a price cut and see when higher demand could create more work.",
    section: "Economics",
  },
  "/future": {
    title: "Could AI give us a shorter workweek?",
    description: "If AI saved a day of work each week, who would get that time back?",
    section: "Future of work",
    type: "article",
  },
  "/reality-check": {
    title: "Is AI taking jobs from young workers?",
    description: "Compare U.S. employment by age, sex and education. See what Census surveys, payrolls and employers can tell us about AI, job cuts, hiring and wages.",
    section: "AI jobs reality check",
    type: "article",
    publishedTime: "2026-12-25",
  },
  "/growth": {
    title: "Job gains, hiring and new firms",
    description: "Compare U.S. payroll growth, hiring and job creation at new firms across industries.",
    section: "Jobs",
  },
  "/history": {
    title: "How did earlier inventions change jobs?",
    description: "Compare the effects of steam power, electricity and computers with what AI could change.",
    section: "History",
    type: "article",
  },
  "/j-curve": {
    title: "Why can work slow down when a company adds AI?",
    description: "See why output per hour can fall while workers learn a new tool.",
    section: "Productivity",
    type: "article",
  },
  "/jobs": {
    title: "What’s changing in your occupation?",
    description: "Explore reports from your field alongside U.S. employment forecasts, pay, workplace skills and related careers.",
    section: "Jobs",
  },
  "/learn/reading-list": {
    title: "Reading list",
    description: "Browse weekly picks on AI and work, with a takeaway from each source.",
    section: "Research",
  },
  "/methodology": {
    title: "How to read the numbers",
    description: "See how JobsData chooses studies, compares results and calculates job scores.",
    section: "Methodology",
    type: "article",
  },
  "/model": {
    title: "How could AI change jobs and pay?",
    description: "Choose how fast AI improves and how quickly companies adopt it. Compare results across industries.",
    section: "Forecasts",
  },
  "/model/budget": {
    title: "Workforce budget planner",
    description: "Set a budget and see one way to divide it among local job programs.",
    section: "Tools",
  },
  "/model/policy": {
    title: "Test a workforce policy",
    description: "Compare local job estimates with and without a workforce program.",
    section: "Tools",
  },
  "/model/portfolio": {
    title: "Build a workforce policy portfolio",
    description: "Adjust funding for several programs and see how the mix could affect local jobs.",
    section: "Tools",
  },
  "/occupation-exposure": {
    title: "How AI could affect your occupation",
    description: "Find your job and see how different assumptions about five factors change its score.",
    section: "Jobs",
  },
  "/prediction": {
    title: "AI and work in 2030",
    description: "Compare your estimates for jobs, wages, AI use and productivity with JobsData forecasts for 2028 and 2030.",
    section: "Forecasts",
    type: "article",
  },
  "/predictions": {
    title: "AI, jobs and pay in charts",
    description: "Compare what researchers measured with what they forecast. Follow each chart to its sources.",
    section: "Research",
  },
  "/predictions/labor-market-watch": {
    title: "Hiring vs. layoffs",
    description: "Compare hiring, layoffs and AI use across U.S. industries.",
    section: "Jobs",
  },
  "/productivity": {
    title: "When AI saves time, what happens to jobs?",
    description: "See which tasks take less time with AI and how employers could use the hours saved.",
    section: "Productivity",
    type: "article",
  },
  "/research": {
    title: "Research library",
    description: "Find studies on AI and jobs, compare findings and download citations.",
    section: "Research",
  },
  "/scorecard": {
    title: "Which parts of your job could AI change?",
    description: "Look up your job’s AI exposure score and see whether there are tool examples for your work.",
    section: "Jobs",
  },
  "/signals": {
    title: "AI tool downloads and U.S. jobs",
    description: "Compare software downloads with monthly U.S. employment by industry.",
    section: "Jobs",
  },
  "/signals/firm-response": {
    title: "How do firms use time saved by AI?",
    description: "Explore how companies could cut staffing, increase output or expand into new markets.",
    section: "Productivity",
  },
  "/suggest": {
    title: "Suggest a source",
    description: "Share a study, report or dataset about AI, hiring or pay for review.",
    section: "Research",
  },
  "/task-visualizer": {
    title: "Which of your tasks could AI do?",
    description: "Choose a job and compare the cost of AI with an hourly wage.",
    section: "Tools",
  },
  "/task-visualizer/economy": {
    title: "AI and U.S. jobs by occupation and pay",
    description: "Compare U.S. wages and see how falling AI prices could affect different occupations.",
    section: "Jobs",
  },
  "/track-record": {
    title: "How close were the jobs forecasts?",
    description: "Compare federal forecasts with actual jobs and see which JobsData predictions we can check in 2030.",
    section: "Forecasts",
  },
  "/work-in-2046": {
    title: "How fast will AI change jobs?",
    description: "Compare five careers through 2046 as employers adopt AI and robots at different speeds.",
    section: "Work in 2046",
    type: "article",
    publishedTime: "2026-12-12",
  },
} as const;

export function pageMetadata(path: keyof typeof sharePages) {
  return shareMetadata(path, sharePages[path]);
}
