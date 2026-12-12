// A dated editorial scenario. Preserve these inputs when source vintages change.
export const years = [2031, 2036, 2046] as const;
export type Year = (typeof years)[number];
export const roles = ["support", "software", "nursing", "electrical", "warehouse"] as const;
export type Role = (typeof roles)[number];
export const dates = [2026, ...years] as const;
export type DayYear = (typeof dates)[number];
type Trend = readonly [number, number, number];
export const paces = ["slow", "central", "fast"] as const;
export type Pace = (typeof paces)[number];
export const paceLabel = { slow: "Slower", central: "My forecast", fast: "Faster" } as const;
type Progress = { capable: Trend; used: Trend };
type Channel = "software" | "robots";

// Percent of candidate hours technically possible, then use conditional on capability.
// These are judgments for three dates, not a fitted curve or percentages of all jobs.
export const rates: Record<Pace, Record<Channel, Progress>> = {
  slow: {
    software: { capable: [45,65,85], used: [35,50,70] },
    robots: { capable: [20,35,60], used: [10,25,50] },
  },
  central: {
    software: { capable: [60,80,95], used: [50,72,90] },
    robots: { capable: [30,60,90], used: [20,45,80] },
  },
  fast: {
    software: { capable: [80,95,100], used: [70,90,98] },
    robots: { capable: [55,85,98], used: [40,75,95] },
  },
};
export const savedFraction = 0.8;
export function saving(eligible: number, channel: Channel, year: Year, pace: Pace) {
  const path = rates[pace][channel];
  const i = years.indexOf(year);
  return eligible * (path.capable[i] / 100) * (path.used[i] / 100) * savedFraction;
}

type Work = { digital: number; physical: number };
type Outlook = Work & {
  name: string; role: string; slug: string; soc: string;
  base: number; bls2035: number; unit: string; volume: Trend;
  assumption: string; risk: string;
};
function labor(job: Work, year: Year, pace: Pace) {
  const digitalSaved = saving(job.digital, "software", year, pace);
  const physicalSaved = saving(job.physical, "robots", year, pace);
  return { digitalSaved, physicalSaved, time: 100 - digitalSaved - physicalSaved };
}
function occupation(input: Outlook) {
  return { ...input, time: years.map(y=>labor(input,y,"central").time) };
}

// Two non-overlapping sets of paid hours per 100 in 2025. Count a robot's
// software within the physical task. The BLS 2035 projection is a comparator.
export const jobs = {
  support: occupation({
    name: "Customer service", role: "Customer service representatives", soc: "43-4051",
    slug: "customer-service-representatives", base: 2666000, bls2035: 2524100,
    unit: "customer requests resolved", volume: [110, 119, 135], digital: 70, physical: 0,
    assumption: "I expect more people to ask for help as chat gets easier. AI can check receipts, explain a return policy and issue most refunds. Customers still need a person when the store makes a mistake.",
    risk: "If a bad answer makes people contact the store again, the time savings shrink.",
  }),
  software: occupation({
    name: "Software", role: "Software developers", soc: "15-1252",
    slug: "software-developers", base: 1717800, bls2035: 1892600,
    unit: "software updates of similar size", volume: [129, 160, 222], digital: 70, physical: 0,
    assumption: "AI can write code and run tests. I expect cheaper development to let more small businesses buy custom software. Each new system needs someone to maintain it.",
    risk: "If most businesses buy the same ready-made apps, demand for developers could fall short.",
  }),
  nursing: occupation({
    name: "Nursing", role: "Registered nurses", soc: "29-1141",
    slug: "registered-nurses", base: 3465400, bls2035: 3660100,
    unit: "days of patient care", volume: [106, 114, 129], digital: 12, physical: 12,
    assumption: "AI can draft notes. Robots can bring supplies and help move patients. I expect a growing older population to need more visits, and a nurse will still have to assess each patient.",
    risk: "If budgets stay flat, patients might wait longer even as the need for care grows.",
  }),
  electrical: occupation({
    name: "Electricians", role: "Electricians", soc: "47-2111",
    slug: "electricians", base: 821000, bls2035: 896900,
    unit: "similar installations or repairs", volume: [108, 118, 139], digital: 10, physical: 36,
    assumption: "I expect more work to upgrade buildings and supply power. Software can plan the job. Robots can mark locations, drill holes and fit standard parts. Old buildings still need people who can adapt the plan.",
    risk: "If contractors can use the same equipment in older buildings, smaller crews could do more of the work.",
  }),
  warehouse: occupation({
    name: "Stocking & orders", role: "Stockers and order fillers", soc: "53-7065",
    slug: "hand-laborers-and-material-movers", base: 2804300, bls2035: 3055000,
    unit: "items stocked or picked", volume: [112, 123, 145], digital: 8, physical: 65,
    assumption: "I expect more orders but fewer hours of walking, picking items and moving boxes. Robots can learn to handle more shapes and sizes in a warehouse. A crowded store is harder.",
    risk: "If robots often damage goods or need a person to rescue a stalled order, stores will have less reason to buy them.",
  }),
} satisfies Record<Role, Outlook & { time: number[] }>;

export function project(role: Role, year: Year, volumeChange = 0, pace: Pace = "central") {
  const job = jobs[role];
  const volume = job.volume[years.indexOf(year)] * (1 + volumeChange / 100);
  const saved = labor(job, year, pace);
  const index = volume * saved.time / 100;
  const withoutRobots = volume * (100 - saved.digitalSaved) / 100;
  return { volume, ...saved, index, withoutRobots, jobs: job.base * index / 100, breakEven: 10000 / saved.time };
}

export const residentBase = 636141;
export const residentMoe = 3249;
type LocalGroup = Work & { label: string; codes: string[]; base: number; factors: Trend; why: string };
// Freeze the C24010 snapshot. Keep every split Census group together.
// Factors represent relative changes in the demand for workers within a
// group, including demographic and non-AI changes. They are not job counts.
export const groups: LocalGroup[] = [
  { label: "Management, business & law", codes: ["management","business-and-financial","legal"],
    digital: 36, physical: 0, base: 139388, factors: [105, 108, 109], why: "More compliance and contract work at first. Later, fewer staff hours for standard reports and reviews." },
  { label: "Trades, production & transport", codes: ["construction-and-extraction","installation-maintenance-and-repair","production","transportation-and-material-moving","farming-fishing-and-forestry"],
    digital: 7, physical: 47, base: 90214, factors: [102, 99, 90], why: "More buildings need electrical work, but robots can move and pick more goods in warehouses. This group also includes the county’s small farming workforce." },
  { label: "Healthcare", codes: ["healthcare"],
    digital: 12, physical: 17, base: 77337, factors: [109, 116, 124], why: "More older residents need care. I assume hospitals and home care agencies can fund and staff additional visits." },
  { label: "Food, personal & other services", codes: ["protective-service","food-preparation-and-serving","building-and-grounds-cleaning","personal-care-and-service"],
    digital: 10, physical: 34, base: 74656, factors: [102, 102, 101], why: "Personal care grows as more people stay at home. Robots can handle more floor cleaning and food prep. Includes cleaning and protective services." },
  { label: "Office & administrative support", codes: ["office-and-administrative-support"],
    digital: 64, physical: 0, base: 63499, factors: [94, 86, 72], why: "Fewer hours go to routing forms, scheduling and retyping records. Appeals and exceptions still need experienced staff." },
  { label: "Sales", codes: ["sales"],
    digital: 43, physical: 8, base: 58493, factors: [99, 95, 87], why: "Routine orders move to automated purchasing. Salespeople keep a larger role in complex purchases and negotiations." },
  { label: "Education & social services", codes: ["education-training-and-library","community-and-social-service"],
    digital: 21, physical: 3, base: 55337, factors: [103, 106, 112], why: "More families need help coordinating benefits and care. School employment depends on enrollment and local budgets." },
  { label: "Engineering, science & arts", codes: ["architecture-and-engineering","life-physical-and-social-science","arts-and-design","media-and-communication","entertainment-and-sports"],
    digital: 41, physical: 6, base: 42616, factors: [104, 107, 111], why: "Research and design work expands. Buyers need fewer hours per standard illustration. This group includes media and entertainment." },
  { label: "Computing & math", codes: ["computer-and-information-technology","math"],
    digital: 60, physical: 0, base: 34601, factors: [112, 121, 130], why: "I expect local hospitals, universities and manufacturers to need more people who can test and maintain software in use." },
];

export function countyMix(year: Year, workforce = residentBase, pace: Pace = "central") {
  const k = years.indexOf(year);
  // Local central weights already reflect automation. Adjust only for the
  // difference in paid time to avoid counting those gains a second time.
  const adjusted = groups.map(g => g.factors[k] * (labor(g,year,pace).time / labor(g,year,"central").time));
  const weights = groups.map((g,i) => g.base * adjusted[i]);
  const sum = weights.reduce((a,b) => a + b, 0);
  const exact = weights.map(w => w * workforce / sum);
  // Allocate remainders once, across all nine groups, to conserve headcount.
  const counts = exact.map(Math.floor);
  const left = workforce - counts.reduce((a,b) => a + b, 0);
  const order = exact.map((v,i) => ({ i, rem: v - counts[i] })).sort((a,b) => b.rem - a.rem);
  for (const { i } of order.slice(0, left)) counts[i]++;
  return groups.map((g,i) => ({
    ...g, weight: adjusted[i], count: counts[i], before: 100 * g.base / residentBase, after: 100 * weights[i] / sum,
  }));
}

export const number = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });
export const change = (n: number, digits = 0) => n.toLocaleString("en-US", {
  maximumFractionDigits: digits, minimumFractionDigits: digits, signDisplay: "exceptZero",
}).replace("-", "−");
