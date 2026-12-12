// Loaded only in the map when a reader requests the county outlook.
import { labor, years, type Work, type Year, type Pace } from "./model";
type Trend = readonly [number, number, number];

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
