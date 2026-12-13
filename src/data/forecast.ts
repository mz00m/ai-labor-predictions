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
  currentObserved: number | null;
  conviction: "very-high" | "high" | "moderate" | "low";
  rationale: string;
  keyCitations: string[];
  sourceCount: number;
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
      "Census BTOS: 17.5% of firms using AI. Doubling every ~18 months but still early.",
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
    currentObserved: 0,
    conviction: "high",
    rationale:
      "Employers may leave jobs vacant when workers quit or retire.",
    keyCitations: [
      "Yale Budget Lab: 0% measured displacement (CPS 2025-2026)",
      "Acemoglu: 0.53-0.66% TFP over 10 years (NBER WP 32487)",
      "PWBM: 0.75% observed (2025)",
      "Anthropic DiD: 0% aggregate effect (2026)",
    ],
    sourceCount: 118,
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
    currentObserved: 13,
    conviction: "very-high",
    rationale:
      "AI can do routine tasks that companies once hired beginners to handle.",
    keyCitations: [
      "Brynjolfsson/ADP: -13% ages 22-25 in top AI-exposure quintile",
      "Dallas Fed: young worker share fell 16.4% to 15.5%",
      "World Bank: entry-level postings fell 18-20%",
      "Lodefalk (Sweden): -5.5% ages 22-25 in AI-exposed SOCs",
    ],
    sourceCount: 52,
    relatedSlug: "white-collar-professional-displacement",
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
    currentObserved: -1.6,
    conviction: "moderate",
    rationale:
      "AI can handle routine coding. Employers still need developers to design and test software.",
    keyCitations: [
      "BLS OEWS: computer programmers -27.5% (2-year observed)",
      "BLS projections: software developers +10% (2025-2035)",
      "Chen & Stratton: 0% firm-level employment effect from Copilot",
      "Brynjolfsson: ages 35-49 grew +9% in AI-exposed tech",
    ],
    sourceCount: 76,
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
    currentObserved: null,
    conviction: "low",
    rationale:
      "Some clients may stop paying for routine work. Others may hire designers for projects they couldn’t afford before.",
    keyCitations: [
      "Association of Illustrators, 2025. Some 32.4% of respondents reported losing work to AI.",
      "Forrester, 2023. The agency forecast covers all automation and all staff.",
      "BLS, 2026. Projections vary widely across creative occupations.",
    ],
    sourceCount: 44,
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
    currentObserved: -19.5,
    conviction: "very-high",
    rationale:
      "If clients can draft copy in-house, fewer of them may pay a freelancer.",
    keyCitations: [
      "Ramp: freelance spend 0.66% to 0.14% of total",
      "Fiverr FY2025: active buyers -13.6%, revenue guidance -3 to -12%",
      "INSEAD/HBS RCT: startups in-housing outsourced work",
      "FRI survey: almost all 5-day freelance SW jobs automatable by 2030",
    ],
    sourceCount: 18,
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
    currentObserved: -6.3,
    conviction: "high",
    rationale:
      "With fewer offers, new hires have less room to negotiate.",
    keyCitations: [
      "OECD youth employment: -8% in AI-exposed roles",
      "Dallas Fed: -0.28pp wage growth in zero-experience-premium jobs",
      "Goldman Sachs: +3.3pp entry-vs-experienced wage gap per 1SD exposure",
      "Burning Glass: 52% of Class of 2023 underemployed 1yr out",
    ],
    sourceCount: 52,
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
    currentObserved: -1.9,
    conviction: "high",
    rationale:
      "Pay could rise in some jobs and fall in others, leaving the middle almost unchanged.",
    keyCitations: [
      "Klump et al.: ~zero robot wage effect (53 studies, 2,143 estimates)",
      "NBER: precisely estimated zero LLM wage effects (2 years)",
      "Dallas Fed: ~zero at median experience premium",
      "Freund & Mann: non-monotonic -- +4% moderate, -35% high exposure",
    ],
    sourceCount: 54,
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
    currentObserved: 23.4,
    conviction: "high",
    rationale:
      "Employers may pay more for people who can put AI to work on difficult tasks.",
    keyCitations: [
      "Oxford/OII: 36% AI skills premium in STEM (10M UK vacancies)",
      "PwC: 30% AI talent salary premium",
      "Dallas Fed: +0.2pp wage growth for high-experience-premium jobs",
      "Anthropic: AI-exposed workers earn 47% more than unexposed",
    ],
    sourceCount: 39,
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
    currentObserved: 23.8, // Census BTOS Q7, cycle 202619 (two weeks ending Sep 6 2026)
    conviction: "high",
    rationale:
      "More firms will try AI as costs fall. Smaller firms may need more time to train staff.",
    keyCitations: [
      "Census BTOS: 3.8% (Aug 2023) to 23.8% (Sep 2026)",
      "St. Louis Fed RPS: 45.2% of adults 18-64 used GenAI for work (May 2026)",
      "OECD: 50% of SMEs say employees lack AI skills",
      "Kolko: adoption pace similar to computer/internet eras",
    ],
    sourceCount: 69,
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
    currentObserved: 45.2, // St. Louis Fed RPS, May 2026 wave (FRED RPSGENAIUSAGESHAREWORK, Q2 2026)
    conviction: "moderate",
    rationale:
      "A worker who uses AI to write one email counts as a user.",
    keyCitations: [
      "St. Louis Fed RPS (Bick, Blandin & Deming): 45.2% of workers, 6.3% of work hours (May 2026)",
      "NY Fed SCE: 58.7% college grads vs 22.9% non-college",
      "FRI economists: 10.1% of work hours GenAI-assisted by 2030",
      "MIT/CCI: AI apps grew 6x but activity coverage only 1.2x",
    ],
    sourceCount: 44,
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
    currentObserved: null,
    conviction: "moderate",
    rationale:
      "Teams can get more done each hour once they learn how to use AI.",
    keyCitations: [
      "Acemoglu: 0.53-0.66% TFP/decade (Hulten's theorem bound)",
      "Merali (Yale RCT): 8%/yr task time reduction",
      "BLS: nonfarm business productivity +2.2% y/y (Q2 2026, revised)",
      "Jones & Tonetti: only 4% above trend by 2040",
    ],
    sourceCount: 35,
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
    currentObserved: 41.2,
    conviction: "high",
    rationale:
      "AI can answer more routine questions. People still handle complex cases.",
    keyCitations: [
      "Klarna: 66% of interactions automated (then partially reversed)",
      "Salesforce: 50% of CS interactions via AI agents (2025)",
      "Gartner: 25% projected automation by 2026",
      "Brynjolfsson QJE: 15% productivity gain for CS agents",
    ],
    sourceCount: 33,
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
