// Published baselines from the original BLS releases. Forecasts and outcomes
// come from Tables 1 and 2 of the matching BLS evaluations, in whole jobs.
// The original projections agree with the evaluations to the nearest 1,000.
export const editions = [
  {
    baseYear: 2014,
    target: 2024,
    issued: "Dec. 8, 2015",
    published: "https://www.bls.gov/news.release/archives/ecopro_12082015.htm",
    table: 2,
    reviewed: "Apr. 10, 2026",
    evaluation: "https://www.bls.gov/emp/evaluations/2014-2024-industry.htm",
  },
  {
    baseYear: 2012,
    target: 2022,
    issued: "Dec. 19, 2013",
    published: "https://www.bls.gov/news.release/archives/ecopro_12192013.htm",
    table: 3,
    reviewed: "Jan. 19, 2024",
    evaluation: "https://www.bls.gov/emp/evaluations/2012-2022-industry.htm",
  },
] as const;

type Counts = readonly [base: number, forecast: number, actual: number];
export const comparisons: ReadonlyArray<readonly [sector: string, jobs2024: Counts, jobs2022: Counts]> = [
  ["All nonfarm payroll jobs", [139811500, 149132000, 158569000], [134427600, 149751000, 153186000]],
  ["Mining", [843800, 924000, 586000], [800500, 922000, 560000]],
  ["Construction", [6138400, 6929000, 8212000], [5640900, 7263000, 7748000]],
  ["Manufacturing", [12188300, 11374000, 12817000], [11918900, 11369000, 12826000]],
  ["Utilities", [553000, 505000, 591000], [554200, 498000, 554000]],
  ["Wholesale trade", [5826000, 6151000, 6145000], [5672800, 6143000, 5963000]],
  ["Retail trade", [15364500, 16129000, 15532000], [14875300, 15966000, 15475000]],
  ["Transportation and warehousing", [4640300, 4777000, 6655000], [4414700, 4742000, 6651000]],
  ["Information", [2739700, 2713000, 2943000], [2677600, 2612000, 3074000]],
  ["Financial activities", [7979500, 8487000, 9169000], [7786300, 8537000, 9045000]],
  ["Professional and business services", [19096200, 20986000, 22621000], [17930200, 21413000, 22572000]],
  ["Private education", [3417400, 3756000, 3963000], [3346900, 4022000, 3795000]],
  ["Health care and social assistance", [18057400, 21852000, 22527000], [16971800, 21966000, 20555000]],
  ["Leisure and hospitality", [14710000, 15651000, 16818000], [13745800, 15035000, 15835000]],
  ["Other services", [6394000, 6662000, 6616000], [6174500, 6823000, 6363000]],
  ["Federal government", [2729000, 2346000, 3000000], [2814000, 2407000, 2869000]],
  ["State and local government", [19134000, 19890000, 20375000], [19103200, 20032000, 19302000]],
];

export function checkJobs([base, forecast, actual]: Counts) {
  const difference = actual - forecast;
  return {
    base, forecast, actual, difference,
    percentOff: Math.abs(difference) / actual * 100,
    direction: Math.sign(actual - base) === Math.sign(forecast - base),
  };
}

// Locked to the version of the editorial forecasts available on Dec 12.
// Do not import live values here. If the site revises a call, append a vintage.
export const archive = "https://github.com/mz00m/ai-labor-predictions/blob/82030196695d5ad09c368f239c25215d1352331a/src/";
export const btosURL = "https://www.census.gov/hfp/btos/downloads/National.xlsx";
export const workUseURL = "https://fred.stlouisfed.org/series/RPSGENAIUSAGESHAREWORK";

type Scenario = {
  id: string;
  label: string;
  target: 2028 | 2030;
  value: number;
  range: [number, number];
  missing: string;
};

// These scenarios were not written with a matching outcome series. A
// retrospective choice of dataset or comparison year would change the bet.
export const unscored: Scenario[] = [
  { id: "customer-service-automation", label: "Customer requests AI handles", target: 2028, value: 55, range: [40, 70], missing: "Companies count help from AI and fully automated replies differently." },
  { id: "freelancer-rates", label: "Change in freelance rates", target: 2028, value: -25, range: [-40, -15], missing: "No starting year or common hourly rate across platforms." },
  { id: "overall-displacement", label: "U.S. jobs AI could replace", target: 2030, value: 1.5, range: [0.5, 3.5], missing: "Payrolls cannot isolate which jobs AI replaced." },
  { id: "entry-level-displacement", label: "Drop in jobs for young workers", target: 2030, value: 15, range: [10, 25], missing: "For ages 22 to 25 in fields most exposed to AI, the starting year is unclear." },
  { id: "tech-displacement", label: "Change in tech jobs", target: 2030, value: -2, range: [-5, 3], missing: "No fixed list of tech jobs or starting year." },
  { id: "creative-displacement", label: "Creative jobs AI could replace", target: 2030, value: 20, range: [12, 35], missing: "A lost freelance assignment may leave the worker employed." },
  { id: "entry-level-wages", label: "Change in starting pay", target: 2030, value: -8, range: [-15, -4], missing: "No fixed group of new hires or starting year." },
  { id: "median-wage", label: "Change in typical pay", target: 2030, value: -1, range: [-5, 3], missing: "The forecast leaves the start date and inflation adjustment open." },
  { id: "high-skill-premium", label: "Extra pay for advanced AI skills", target: 2030, value: 25, range: [15, 40], missing: "No fixed comparison group for workers with AI skills." },
  { id: "productivity", label: "Gain in output per hour from AI", target: 2030, value: 8, range: [3, 15], missing: "Output per hour includes gains from many causes." },
];

export const openCalls = [
  {
    id: "firm-adoption", label: "U.S. employers using AI", value: 35, range: [25, 50], target: 2030,
    baseline: 24.6, when: "Nov. 2026", link: btosURL,
    source: "Census business survey",
    rule: "Use the final 2030 survey period. Count nonfarm employers that used AI in any business function in the previous two weeks. The starting survey ended Nov. 15, 2026.",
  },
  {
    id: "worker-adoption", label: "U.S. workers using generative AI at work", value: 65, range: [50, 80], target: 2030,
    baseline: 40.5, when: "Aug. 2026", link: workUseURL,
    source: "Real-Time Population Survey",
    rule: "Use the last 2030 reading for employed U.S. adults ages 18 to 64 who used generative AI for work.",
  },
] as const;
