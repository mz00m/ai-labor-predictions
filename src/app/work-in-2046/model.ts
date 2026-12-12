// A dated editorial scenario. Preserve these inputs when source vintages change.
export const years = [2031, 2036, 2046] as const;
export type Year = (typeof years)[number];
export const roles = ["support", "software", "nursing", "electrical"] as const;
export type Role = (typeof roles)[number];
export const dates = [2026, ...years] as const;
export type DayYear = (typeof dates)[number];
type Trend = readonly [number, number, number];
type Outlook = {
  name: string; role: string; slug: string; soc: string;
  base: number; bls2035: number; unit: string; volume: Trend; time: Trend;
  assumption: string; risk: string;
};

// The BLS 2025–35 projection is a comparator only. Volume and paid time
// are independent judgments about all causes relative to 2025 = 100.
export const jobs: Record<Role, Outlook> = {
  support: {
    name: "Customer service", role: "Customer service representatives", soc: "43-4051",
    slug: "customer-service-representatives", base: 2666000, bls2035: 2524100,
    unit: "customer issue resolved", volume: [110, 119, 135], time: [85, 73, 55],
    assumption: "I expect more people to ask for help when it takes seconds to start a chat. A growing share of routine requests will finish without a person. The remaining disputes will take longer each.",
    risk: "If customers keep calling back after an automated answer, the savings disappear. Count the whole issue through the final correction.",
  },
  software: {
    name: "Software", role: "Software developers", soc: "15-1252",
    slug: "software-developers", base: 1717800, bls2035: 1892600,
    unit: "comparable software change in service", volume: [129, 160, 222], time: [82, 67, 51],
    assumption: "I expect cheaper development to bring custom software within reach of small firms. Each new system also needs maintenance. Time falls more slowly than code generation speeds suggest because people still test changes and handle failures.",
    risk: "If a few shared products replace custom systems, the number of releases may fall short. At half the labor per change, output must roughly double to support the same staff.",
  },
  nursing: {
    name: "Nursing", role: "Registered nurses", soc: "29-1141",
    slug: "registered-nurses", base: 3465400, bls2035: 3660100,
    unit: "patient day of nursing care", volume: [106, 114, 129], time: [99, 96, 93],
    assumption: "I expect an older population to need more care. Voice notes may save time, but nurses will spend much of it with patients or coordinating a safe trip home. I assume funding covers most of the extra care.",
    risk: "If insurers and public budgets do not pay for extra visits, growing need can turn into longer waits instead of more jobs.",
  },
  electrical: {
    name: "Electrical work", role: "Electricians", soc: "47-2111",
    slug: "electricians", base: 821000, bls2035: 896900,
    unit: "comparable installation or repair", volume: [108, 118, 139], time: [98, 94, 88],
    assumption: "I expect building upgrades and new electrical loads to keep crews busy. Better estimates, scheduling and prefabricated parts trim time. Much of the work still happens inside buildings that differ from their plans.",
    risk: "A prolonged slowdown in construction or a much faster shift to factory assembly would cut the demand for on-site labor.",
  },
};

export function project(role: Role, year: Year, volumeChange = 0) {
  const job = jobs[role];
  const k = years.indexOf(year);
  const volume = job.volume[k] * (1 + volumeChange / 100);
  const time = job.time[k];
  const index = volume * time / 100;
  return { volume, time, index, jobs: job.base * index / 100, breakEven: 10000 / time };
}

export const residentBase = 636141;
export const residentMoe = 3249;
type LocalGroup = { label: string; codes: string[]; base: number; factors: Trend; why: string };
// Freeze the C24010 snapshot. Keep every split Census group together.
// Factors represent relative changes in the demand for workers within a
// group, including demographic and non-AI changes. They are not job counts.
export const groups: LocalGroup[] = [
  { label: "Management, business & law", codes: ["management","business-and-financial","legal"],
    base: 139388, factors: [105, 108, 109], why: "More compliance and contract work at first. Later, fewer staff hours for standard reports and reviews." },
  { label: "Trades, production & transport", codes: ["construction-and-extraction","installation-maintenance-and-repair","production","transportation-and-material-moving","farming-fishing-and-forestry"],
    base: 90214, factors: [103, 105, 104], why: "Repair work and electrification grow even as warehouses automate. This group also includes the county’s small farming workforce." },
  { label: "Healthcare", codes: ["healthcare"],
    base: 77337, factors: [109, 117, 131], why: "More older residents need care. I assume hospitals and home care agencies can fund and staff additional visits." },
  { label: "Food, personal & other services", codes: ["protective-service","food-preparation-and-serving","building-and-grounds-cleaning","personal-care-and-service"],
    base: 74656, factors: [102, 105, 111], why: "Personal care grows as more people stay at home. Ordering takes less staff time. Includes cleaning and protective services." },
  { label: "Office & administrative support", codes: ["office-and-administrative-support"],
    base: 63499, factors: [94, 86, 72], why: "Fewer hours go to routing forms, scheduling and retyping records. Appeals and exceptions still need experienced staff." },
  { label: "Sales", codes: ["sales"],
    base: 58493, factors: [99, 95, 87], why: "Routine orders move to automated purchasing. Salespeople keep a larger role in complex purchases and negotiations." },
  { label: "Education & social services", codes: ["education-training-and-library","community-and-social-service"],
    base: 55337, factors: [103, 106, 112], why: "More families need help coordinating benefits and care. School employment depends on enrollment and local budgets." },
  { label: "Engineering, science & arts", codes: ["architecture-and-engineering","life-physical-and-social-science","arts-and-design","media-and-communication","entertainment-and-sports"],
    base: 42616, factors: [104, 107, 111], why: "Research and design work expands. Buyers need fewer hours per standard illustration. This group includes media and entertainment." },
  { label: "Computing & math", codes: ["computer-and-information-technology","math"],
    base: 34601, factors: [112, 121, 130], why: "I expect local hospitals, universities and manufacturers to need more people who can test and maintain software in use." },
];

export function countyMix(year: Year, workforce = residentBase) {
  const k = years.indexOf(year);
  const weights = groups.map(g => g.base * g.factors[k]);
  const sum = weights.reduce((a,b) => a + b, 0);
  const exact = weights.map(w => w * workforce / sum);
  // Allocate remainders once, across all nine groups, to conserve headcount.
  const counts = exact.map(Math.floor);
  const left = workforce - counts.reduce((a,b) => a + b, 0);
  const order = exact.map((v,i) => ({ i, rem: v - counts[i] })).sort((a,b) => b.rem - a.rem);
  for (const { i } of order.slice(0, left)) counts[i]++;
  return groups.map((g,i) => ({
    ...g, count: counts[i], before: 100 * g.base / residentBase, after: 100 * weights[i] / sum,
  }));
}

export const number = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });
export const change = (n: number, digits = 0) => n.toLocaleString("en-US", {
  maximumFractionDigits: digits, minimumFractionDigits: digits, signDisplay: "exceptZero",
}).replace("-", "−");
