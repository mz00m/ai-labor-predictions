import { impact, economicDefaults } from "./economy";
import { presetRuns, type Pace, type Scenario } from "./scenario";
export { paces, paceLabel, type Pace } from "./scenario";

// A dated editorial scenario. Preserve these inputs when source vintages change.
export const years = [2031, 2036, 2046] as const;
export type Year = (typeof years)[number];
export const roles = ["support", "software", "nursing", "electrical", "warehouse"] as const;
export type Role = (typeof roles)[number];
export const dates = [2026, ...years] as const;
export type DayYear = (typeof dates)[number];
type Trend = readonly [number, number, number];
export type Work = { digital: number; physical: number };
type Channel = "software" | "robots";
export function saving(eligible: number, channel: Channel, year: Year, pace: Pace) {
  const job = channel === "robots" ? {digital:0,physical:eligible} : {digital:eligible,physical:0};
  return labor(job,year,pace).saved;
}
type Outlook = Work & {
  name: string; role: string; slug: string; soc: string;
  base: number; bls2035: number; unit: string; volume: Trend;
  assumption: string; risk: string;
};
export function labor(job: Work, year: Year, plan: Pace | Scenario, volume=100) {
  const { input, paths } = typeof plan === "string" ? presetRuns[plan] : plan;
  return impact(job,paths[year-2026],paths[0],input,volume);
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
    unit: "customer requests resolved", volume: [102, 104, 108], digital: 70, physical: 0,
    assumption: "I expect customer requests to grow roughly in line with the number of shoppers. AI can check receipts and issue simple refunds.",
    risk: "If a bad answer makes people contact the store again, the time savings shrink.",
  }),
  software: occupation({
    name: "Software", role: "Software developers", soc: "15-1252",
    slug: "software-developers", base: 1717800, bls2035: 1892600,
    unit: "software updates of similar size", volume: [110, 121, 149], digital: 70, physical: 0,
    assumption: "I expect more businesses to need software as they move services online. Each new system needs updates. AI can write code and run tests.",
    risk: "If most businesses buy the same ready-made apps, demand for developers could fall short.",
  }),
  nursing: occupation({
    name: "Nursing", role: "Registered nurses", soc: "29-1141",
    slug: "registered-nurses", base: 3465400, bls2035: 3660100,
    unit: "days of patient care", volume: [106, 114, 129], digital: 12, physical: 12,
    assumption: "As the population ages, I expect more patients to need care. Robots can bring supplies and AI can draft notes. A nurse still has to assess each patient.",
    risk: "If budgets stay flat, patients might wait longer even as the need for care grows.",
  }),
  electrical: occupation({
    name: "Electricians", role: "Electricians", soc: "47-2111",
    slug: "electricians", base: 821000, bls2035: 896900,
    unit: "similar installations or repairs", volume: [106, 113, 128], digital: 10, physical: 36,
    assumption: "Older buildings need upgrades. Robots can mark locations and fit standard parts. Electricians still have to check the plan against what they find on site.",
    risk: "If contractors can use the same equipment in older buildings, smaller crews could do more of the work.",
  }),
  warehouse: occupation({
    name: "Stocking & orders", role: "Stockers and order fillers", soc: "53-7065",
    slug: "hand-laborers-and-material-movers", base: 2804300, bls2035: 3055000,
    unit: "items stocked or picked", volume: [104, 108, 117], digital: 8, physical: 65,
    assumption: "I expect people to order more goods online. A robot can pick and pack boxes in a warehouse more easily than it can stock a crowded store.",
    risk: "If robots often damage goods or need a person to rescue a stalled order, stores will have less reason to buy them.",
  }),
} satisfies Record<Role, Outlook & { time: number[] }>;

export function project(role: Role, year: Year, volumeChange = 0, plan: Pace | Scenario = "central") {
  const job = jobs[role];
  const scenario = typeof plan === "string" ? presetRuns[plan] : plan;
  // The five stories each have a separate trajectory for core customer demand.
  // Move that trajectory only by the change from the economy's default growth.
  const growth = (1+scenario.input.annualGrowth/100)/(1+economicDefaults.annualGrowth/100);
  const volume = job.volume[years.indexOf(year)] * (1 + volumeChange / 100) * growth ** (year-2026);
  const outcome = labor(job,year,scenario,volume);
  return { ...outcome, jobs: job.base * outcome.index / 100 };
}

export const number = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });
export const change = (n: number, digits = 0) => n.toLocaleString("en-US", {
  maximumFractionDigits: digits, minimumFractionDigits: digits, signDisplay: "exceptZero",
}).replace("-", "−");
