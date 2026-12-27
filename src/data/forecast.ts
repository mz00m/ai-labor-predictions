export interface ForecastPrediction {
  id: string;
  category: "displacement" | "wages" | "adoption" | "productivity";
  title: string;
  shortTitle: string;
  unit: string;
  timeHorizon: string;
  prediction: number;
  confidenceLow: number;
  confidenceHigh: number;
  conviction: "very-high" | "high" | "moderate" | "low";
  rationale: string;
  evidence: { label: string; url: string; finding: string };
  relatedSlug?: string;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
}

export interface RadarDimension {
  dimension: string;
  score: number;
  label: string;
  role: "pressure" | "buffer";
  description: string;
}

export interface EconomistView {
  name: string;
  affiliation: string;
  stance: "optimistic" | "cautious" | "skeptical";
  stanceLabel: string;
  summary: string;
  keyQuote: string;
}

export const ECONOMY_RADAR: RadarDimension[] = [
  {
    dimension: "technicalExposure",
    score: 6.5,
    label: "Technical Exposure",
    role: "pressure",
    description:
      "67% of US jobs have some AI task overlap. But exposure measures capability, not deployment.",
  },
  {
    dimension: "adoptionSpeed",
    score: 5.0,
    label: "Adoption Speed",
    role: "pressure",
    description:
      "In the two weeks ending November 29, 2026, 24.7% of U.S. nonfarm employers reported using AI.",
  },
  {
    dimension: "adaptability",
    score: 5.5,
    label: "Worker Adaptability",
    role: "buffer",
    description:
      "Mixed: high-skill workers retrain well, but net liquid wealth and geographic mobility vary widely.",
  },
  {
    dimension: "demandElasticity",
    score: 6.0,
    label: "Demand Elasticity",
    role: "buffer",
    description:
      "Historically strong. Cheaper output expands markets. ATMs didn't kill teller jobs for 30 years.",
  },
  {
    dimension: "complementarity",
    score: 6.5,
    label: "AI Complementarity",
    role: "buffer",
    description:
      "Augmentation currently dominates. QJE: AI assistance boosts productivity 15% without replacing workers.",
  },
];

export const FORECAST_PREDICTIONS: ForecastPrediction[] = [
  {
    id: "overall-displacement",
    category: "displacement",
    title: "U.S. jobs AI could replace",
    shortTitle: "Overall displacement",
    unit: "%",
    timeHorizon: "By 2030",
    prediction: 1.5,
    confidenceLow: 0.5,
    confidenceHigh: 3.5,
    conviction: "high",
    rationale:
      "Employers may leave jobs vacant when workers quit or retire.",
    evidence: {
      label: "Yale Budget Lab · December 17, 2026",
      url: "https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/",
      finding: "U.S. household data through November showed no clear evidence of widespread disruption linked to AI. They cannot establish how many jobs AI replaced.",
    },
    relatedSlug: "overall-us-displacement",
    sliderMin: 0,
    sliderMax: 15,
    sliderStep: 0.5,
  },
  {
    id: "entry-level-displacement",
    category: "displacement",
    title: "Drop in jobs for 22- to 25-year-olds in fields most exposed to AI",
    shortTitle: "Entry-level jobs",
    unit: "%",
    timeHorizon: "By 2030",
    prediction: 15,
    confidenceLow: 10,
    confidenceHigh: 25,
    conviction: "very-high",
    rationale:
      "AI can do routine tasks that companies once hired beginners to handle.",
    evidence: {
      label: "Stanford and ADP · December 2026",
      url: "https://digitaleconomy.stanford.edu/app/uploads/2026/12/AIEI_MU_Dec26.pdf#page=1",
      finding: "At the same employers, employment for ages 22–25 in the most exposed jobs fell 4.2% from November 2025 to November 2026. The change includes all causes.",
    },
    relatedSlug: "early-career-employment-decline",
    sliderMin: 0,
    sliderMax: 40,
    sliderStep: 1,
  },
  {
    id: "tech-displacement",
    category: "displacement",
    title: "Change in tech jobs",
    shortTitle: "Tech sector net",
    unit: "%",
    timeHorizon: "By 2030",
    prediction: -2,
    confidenceLow: -5,
    confidenceHigh: 3,
    conviction: "moderate",
    rationale:
      "AI can handle routine coding. Employers still need developers to design and test software.",
    evidence: {
      label: "Metaculus · December 22, 2026",
      url: "https://www.metaculus.com/labor-hub/jobs/software-developers/",
      finding: "Forecasters expected 9% fewer U.S. jobs for software and web developers, programmers and testers in 2030 than in 2025. The forecast covers all causes of employment change.",
    },
    relatedSlug: "tech-sector-displacement",
    sliderMin: -15,
    sliderMax: 10,
    sliderStep: 0.5,
  },
  {
    id: "creative-displacement",
    category: "displacement",
    title: "Creative jobs AI could replace",
    shortTitle: "Creative industry",
    unit: "%",
    timeHorizon: "By 2030",
    prediction: 20,
    confidenceLow: 12,
    confidenceHigh: 35,
    conviction: "low",
    rationale:
      "Some clients may stop paying for routine work. Others may hire designers for projects they couldn’t afford before.",
    evidence: {
      label: "Society of Authors · April 11, 2024",
      url: "https://societyofauthors.org/2024/04/11/soa-survey-reveals-a-third-of-translators-and-quarter-of-illustrators-losing-work-to-ai/",
      finding: "In this survey, 26% of illustrators said they had lost work to generative AI. An illustrator can lose a commission and still have a job.",
    },
    relatedSlug: "creative-industry-displacement",
    sliderMin: 0,
    sliderMax: 50,
    sliderStep: 1,
  },
  {
    id: "freelancer-rates",
    category: "wages",
    title: "Change in freelance rates",
    shortTitle: "Freelancer rates",
    unit: "%",
    timeHorizon: "By 2028",
    prediction: -25,
    confidenceLow: -40,
    confidenceHigh: -15,
    conviction: "very-high",
    rationale:
      "If clients can draft copy in-house, fewer of them may pay a freelancer.",
    evidence: {
      label: "Upwork · July 14, 2026",
      url: "https://www.upwork.com/research/research-future-workforce-index-2026",
      finding: "For generative AI and creative production work, earnings per contract fell 13% from a year earlier while contract starts rose 90%.",
    },
    relatedSlug: "freelancer-rate-impact",
    sliderMin: -50,
    sliderMax: 0,
    sliderStep: 1,
  },
  {
    id: "entry-level-wages",
    category: "wages",
    title: "Change in starting pay",
    shortTitle: "Entry-level wages",
    unit: "%",
    timeHorizon: "By 2030",
    prediction: -8,
    confidenceLow: -15,
    confidenceHigh: -4,
    conviction: "high",
    rationale:
      "With fewer offers, new hires have less room to negotiate.",
    evidence: {
      label: "Census Bureau · September 2026, page 3",
      url: "https://www2.census.gov/ces/wp/2026/CES-WP-26-56.pdf#page=4",
      finding: "Graduates in the most exposed majors lost ground relative to those in less exposed fields. The estimated earnings gap narrowed from about 13% initially to 5% after two years.",
    },
    relatedSlug: "entry-level-wage-impact",
    sliderMin: -25,
    sliderMax: 5,
    sliderStep: 0.5,
  },
  {
    id: "median-wage",
    category: "wages",
    title: "Change in pay for the typical worker",
    shortTitle: "Median wage",
    unit: "%",
    timeHorizon: "By 2030",
    prediction: -1,
    confidenceLow: -5,
    confidenceHigh: 3,
    conviction: "high",
    rationale:
      "Pay could rise in some jobs and fall in others, leaving the middle almost unchanged.",
    evidence: {
      label: "Bureau of Labor Statistics · October 21, 2026",
      url: "https://www.bls.gov/news.release/archives/wkyeng_10212026.htm",
      finding: "After inflation, median weekly pay for full-time workers fell 2.1% from Q3 2025 to Q3 2026. The data cannot isolate the effect of AI.",
    },
    relatedSlug: "median-wage-impact",
    sliderMin: -15,
    sliderMax: 10,
    sliderStep: 0.5,
  },
  {
    id: "high-skill-premium",
    category: "wages",
    title: "Extra pay for advanced AI skills",
    shortTitle: "AI skill premium",
    unit: "%",
    timeHorizon: "By 2030",
    prediction: 25,
    confidenceLow: 15,
    confidenceHigh: 40,
    conviction: "high",
    rationale:
      "Employers may pay more for people who can put AI to work on difficult tasks.",
    evidence: {
      label: "PwC · 2026 Jobs Barometer, page 23",
      url: "https://www.pwc.com/gx/en/issues/artificial-intelligence/job-barometer/2026/2026-global-ai-jobs-barometer-full-report.pdf#page=23",
      finding: "In 2025, job ads requiring AI skills offered 62% higher pay on average across sectors. This comparison includes a wider range of skills than our forecast.",
    },
    relatedSlug: "high-skill-wage-premium",
    sliderMin: 5,
    sliderMax: 60,
    sliderStep: 1,
  },
  {
    id: "firm-adoption",
    category: "adoption",
    title: "Businesses using AI",
    shortTitle: "Firm adoption",
    unit: "%",
    timeHorizon: "By 2030",
    prediction: 35,
    confidenceLow: 25,
    confidenceHigh: 50,
    conviction: "high",
    rationale:
      "More firms will try AI as costs fall. Smaller firms may need more time to train staff.",
    evidence: {
      label: "Census Bureau · December 17, 2026 (Excel)",
      url: "https://www.census.gov/hfp/btos/downloads/National.xlsx",
      finding: "In the two weeks ending November 29, 2026, 24.7% of U.S. nonfarm employers reported using AI. The standard error was 0.35 percentage points. The previous estimate was 24.6%. Question 7 has covered all business functions since November 2025.",
    },
    relatedSlug: "ai-adoption-rate",
    sliderMin: 10,
    sliderMax: 80,
    sliderStep: 1,
  },
  {
    id: "worker-adoption",
    category: "adoption",
    title: "Workers using generative AI on the job",
    shortTitle: "Worker AI usage",
    unit: "%",
    timeHorizon: "By 2030",
    prediction: 65,
    confidenceLow: 50,
    confidenceHigh: 80,
    conviction: "moderate",
    rationale:
      "A worker who uses AI to write one email counts as a user.",
    evidence: {
      label: "St. Louis Fed · December 22, 2026",
      url: "https://fred.stlouisfed.org/series/RPSGENAIUSAGESHAREWORK",
      finding: "In November 2026, 38.2% of employed U.S. adults ages 18–64 reported using generative AI for work, down from 40.5% in August.",
    },
    relatedSlug: "genai-work-adoption",
    sliderMin: 25,
    sliderMax: 95,
    sliderStep: 1,
  },
  {
    id: "productivity",
    category: "productivity",
    title: "Increase in output per hour from AI",
    shortTitle: "Productivity gain",
    unit: "%",
    timeHorizon: "By 2030",
    prediction: 8,
    confidenceLow: 3,
    confidenceHigh: 15,
    conviction: "moderate",
    rationale:
      "Teams can get more done each hour once they learn how to use AI.",
    evidence: {
      label: "Bureau of Labor Statistics · December 8, 2026",
      url: "https://www.bls.gov/news.release/archives/prod2_12082026.htm",
      finding: "U.S. nonfarm business output per hour grew 2.4% from Q3 2025 to Q3 2026. Economists cannot yet tell how much AI contributed.",
    },
    relatedSlug: undefined,
    sliderMin: 0,
    sliderMax: 30,
    sliderStep: 1,
  },
  {
    id: "customer-service-automation",
    category: "displacement",
    title: "Customer requests AI handles",
    shortTitle: "CS automation",
    unit: "%",
    timeHorizon: "By 2028",
    prediction: 55,
    confidenceLow: 40,
    confidenceHigh: 70,
    conviction: "high",
    rationale:
      "AI can answer more routine questions. People still handle complex cases.",
    evidence: {
      label: "Salesforce · November 2025",
      url: "https://www.salesforce.com/news/stories/state-of-service-report-announcement-2025/",
      finding: "Service teams said AI handled 30% of their cases in 2025. They expected it to handle 50% in 2027.",
    },
    relatedSlug: "customer-service-automation",
    sliderMin: 20,
    sliderMax: 90,
    sliderStep: 1,
  },
];

export const ECONOMIST_VIEWS: EconomistView[] = [
  {
    name: "Daron Acemoglu",
    affiliation: "MIT (Nobel 2024)",
    stance: "skeptical",
    stanceLabel: "Structural Skeptic",
    summary:
      "The displacement estimates are reasonable but incomplete. Where is the reinstatement effect? New task creation is the historical norm and should be modeled. The bigger risk is 'so-so automation' -- AI just good enough to be adopted but not productive enough to justify the displacement.",
    keyQuote:
      "We currently have the wrong direction for AI. We're using it too much for automation and not enough for providing expertise and information to workers.",
  },
  {
    name: "Erik Brynjolfsson",
    affiliation: "Stanford",
    stance: "optimistic",
    stanceLabel: "Augmentation Optimist",
    summary:
      "The productivity estimate is too conservative. We are in the dip of the J-curve, not the steady state. The entry-level displacement is real -- our canaries paper documents it -- but augmentation-heavy sectors show positive youth employment. The design choice between automation and augmentation is what determines outcomes.",
    keyQuote:
      "Exposure is not destiny -- it depends on whether firms choose automation or augmentation.",
  },
  {
    name: "Martha Gimbel",
    affiliation: "Yale Budget Lab",
    stance: "skeptical",
    stanceLabel: "Data Realist",
    summary:
      "Show me the CPS microdata. The observed data says near-zero aggregate displacement through 2026. Projections are projections. The freelancer prediction is the most defensible because it rests on observed platform data. Everything else needs to distinguish AI from interest rates, tariffs, and immigration policy.",
    keyQuote:
      "If the AI apocalypse is coming, it's not helpful to declare it's here before it's here.",
  },
  {
    name: "James Bessen",
    affiliation: "Boston University",
    stance: "optimistic",
    stanceLabel: "Historical Institutionalist",
    summary:
      "Demand elasticity is undersold in these predictions. History says cost reductions expand demand more than expected. The creative industry prediction should account for the textile analogy: 98% labor reduction per unit, yet decades of employment growth from demand expansion. Adjustment costs are real but gradual.",
    keyQuote:
      "Technology does not automatically help workers. Yet so far AI has not led to large-scale job losses.",
  },
  {
    name: "Jed Kolko",
    affiliation: "PIIE",
    stance: "cautious",
    stanceLabel: "Measurement Methodologist",
    summary:
      "Which exposure measure are these predictions based on? Results are measure-sensitive. I would widen all confidence intervals by 50%. The research is in the first inning. Check for streetlamp bias -- we may be predicting displacement in occupations that are measurable rather than those that matter most.",
    keyQuote:
      "AI's biggest labor-market impact may be on precisely the kinds of workers who are most likely to write about it.",
  },
  {
    name: "Alex Imas",
    affiliation: "Chicago Booth",
    stance: "cautious",
    stanceLabel: "Behavioral Bridge",
    summary:
      "The micro-macro disconnect is the elephant in the room. Why aren't 15-40% task-level productivity gains showing up at the firm level? Either adoption is shallower than measured, or specification hazard means inequality in who benefits. Machine fluency is the new human capital -- and it is not equally distributed.",
    keyQuote:
      "You cannot assume demand will absorb supply -- that is doing all the work in these projections.",
  },
];

export const CATEGORY_COLORS: Record<string, string> = {
  displacement: "#F66B5C",
  wages: "#F59E0B",
  adoption: "#22C55E",
  productivity: "#5C61F6",
};

export const CONVICTION_COLORS: Record<string, string> = {
  "very-high": "#16a34a",
  high: "#3b82f6",
  moderate: "#f59e0b",
  low: "#ef4444",
};
