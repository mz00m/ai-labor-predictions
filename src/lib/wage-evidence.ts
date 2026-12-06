export const WAGE_SLUG = "median-wage-impact";
export const wageTitle = "What is AI doing to wages?";
export const wageDescription = "U.S. pay trends, studies of jobs exposed to AI, and future scenarios answer different questions. The evidence does not establish one national wage effect.";
export const wageSections = [
  {
    label: "What workers earned",
    entries: [
      { source: "BLS · U.S. baseline", headline: "$1,232 a week", note: "Median usual weekly earnings for U.S. full-time wage and salary workers in Q3 2026. Compared with Q3 2025, pay was up 1.5% before inflation and down about 2.1% after inflation (not seasonally adjusted). This compares the median across two groups of workers, not raises for the same people, and does not isolate AI.", link: "BLS Tables 1 and 2", url: "https://www.bls.gov/news.release/archives/wkyeng_10212026.htm" },
    ],
  },
  {
    label: "What AI-exposure studies found",
    entries: [
      { source: "The Budget Lab at Yale · U.S.", headline: "No detectable real hourly wage effect", note: "Through Q1 2026, a comparison of occupation-level median wages found no statistically significant effect. It does not rule out changes for specific workers or occupations.", link: "Yale analysis, Figures 3–4", url: "https://budgetlab.yale.edu/research/what-we-do-and-dont-know-about-how-ai-affecting-labor-market" },
      { source: "Indeed Hiring Lab · U.S. postings", headline: "4.7% higher advertised pay", note: "Within the same job title, postings with higher AI exposure advertised higher pay in Indeed’s September 2026 study. Within occupations at comparable seniority, the estimate shrank to 2.4% and was not statistically significant. These are different specifications, not a confidence interval or actual wages paid.", link: "Indeed study", url: "https://hiringlab.indeed.com/2026/09/17/ai-exposure-isnt-squeezing-advertised-pay-in-the-us-its-boosting-it/" },
      { source: "Azar, Giné and Sanz-Espín · U.S. services", headline: "10.8% lower imputed starting pay", note: "In knowledge-intensive services, the working paper compares the 90th and 10th percentiles of potential automation exposure. The higher-exposure group had lower imputed starting pay in Revelio data through June 2026. Imputed pay is estimated, not directly observed; this is not a change in the national median.", link: "Authors’ working paper, pp. 1–3", url: "https://ei.cerge-ei.cz/pdf/events/papers/ssrn-5842084.pdf" },
    ],
  },
  {
    label: "What a future scenario assumes",
    entries: [
      { source: "Anthropic Institute · 2030 model", headline: "2.1% higher average wages in one scenario", note: "In the substantial-change scenario, average wages are 2.1% above the model’s no-AI path in 2030. Wages in cognitive occupations are 0.3% below that path and other wages 5.9% above. It is an average, not a median, and the authors do not assign the scenario a probability.", link: "Scenario paper, pp. 31 and 33", url: "https://assets.claude.com/cf58f84d46a4a76bf5a5b039ac695fba6b80041c.pdf#page=33" },
    ],
  },
];
