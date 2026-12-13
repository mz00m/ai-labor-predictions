export const WAGE_SLUG = "median-wage-impact";
export const wageTitle = "What is AI doing to wages?";
export const wageDescription = "Typical U.S. pay lagged inflation in the third quarter of 2026. Researchers haven’t found a clear nationwide effect from AI.";
export const wageSections = [
  {
    label: "What workers earned",
    entries: [
      { source: "BLS · U.S. baseline", headline: "$1,232 a week", note: "Median usual weekly earnings for U.S. full-time wage and salary workers in Q3 2026. Compared with Q3 2025, pay was up 1.5% before inflation and down about 2.1% after inflation (not seasonally adjusted). This compares the median across two groups of workers, not raises for the same people, and does not isolate AI.", link: "BLS Tables 1 and 2", url: "https://www.bls.gov/news.release/archives/wkyeng_10212026.htm" },
    ],
  },
  {
    label: "Do jobs that AI could change pay more?",
    entries: [
      { source: "The Budget Lab at Yale · U.S.", headline: "No clear change in hourly pay after inflation", note: "Yale compared typical pay across occupations through March 2026. Some jobs may have seen larger changes.", link: "Yale analysis, Figures 3–4", url: "https://budgetlab.yale.edu/research/what-we-do-and-dont-know-about-how-ai-affecting-labor-market" },
      { source: "Indeed Hiring Lab · U.S. postings", headline: "4.7% higher advertised pay", note: "Indeed compared ads with the same job title. Jobs where AI could do more tasks offered higher pay. Matching experience levels within occupations narrowed the gap to 2.4%, a difference that could be due to chance.", link: "Indeed study", url: "https://hiringlab.indeed.com/2026/09/17/ai-exposure-isnt-squeezing-advertised-pay-in-the-us-its-boosting-it/" },
      { source: "Azar, Giné and Sanz-Espín · U.S. services", headline: "10.8% lower estimated starting pay", note: "Researchers compared service jobs near the top and bottom of their automation scale. They estimated starting pay from Revelio data through June 2026.", link: "Authors’ working paper, pp. 1–3", url: "https://ei.cerge-ei.cz/pdf/events/papers/ssrn-5842084.pdf" },
    ],
  },
  {
    label: "What could happen by 2030?",
    entries: [
      { source: "Anthropic Institute · 2030 model", headline: "Average wages 2.1% higher than without AI in one scenario", note: "In this model, pay for jobs centered on thinking and analysis falls 0.3% below the no-AI estimate. Pay for other jobs rises 5.9% above it. The authors don’t say how likely this is.", link: "Scenario paper, pp. 31 and 33", url: "https://assets.claude.com/cf58f84d46a4a76bf5a5b039ac695fba6b80041c.pdf#page=33" },
    ],
  },
];
