import rates from "@/data/young-workers-cps.json";
import registry from "@/data/confirmed-sources.json";
import jobs from "@/data/jobs-and-hiring.json";
import { quarters } from "@/lib/job-flows-us";
import { forecastHistories } from "@/app/predictions/[slug]/forecast-history";

export const checked = "2026-12-25";
export const cps = "https://www.census.gov/data/datasets/time-series/demo/cps/cps-basic.html";
export const replication = "https://github.com/mz00m/ai-labor-predictions/blob/main/scripts/replicate-young-workers.py";

// EIG Fig. 9 reports scores among employed 22–29-year-olds only. They
// cannot be imputed to older groups or to people outside employment.
const exposure = {
  Women: { degree: 0.427, other: 0.311 },
  Men: { degree: 0.471, other: 0.236 },
};
const rounded = (n: number) => +n.toFixed(6);
export const comparisons = rates.map(r => {
  const earlier = r["2019"], later = r.throughNov2026;
  const scores = exposure[r.sex as keyof typeof exposure];
  return {
    ...r,
    employmentChangePP: rounded(later.employed - earlier.employed),
    unemploymentContributionPP: rounded(earlier.unemployed - later.unemployed),
    participationContributionPP: rounded(earlier.outsideLaborForce - later.outsideLaborForce),
    exposure: r.age === "22–29" ? scores[r.bachelors ? "degree" : "other"] : null,
  };
});

function source(id: keyof typeof registry.sources, locator: string) {
  const { title, url, publisher, datePublished } = registry.sources[id];
  return { id, title, url, publisher, datePublished, locator };
}

export const evidence = {
  eig: source("glasner-goldschlag-garcia-young-workers-2026-12", "Figures 4, 6 and 9"),
  stanford: source("stanford-del-indicators-december-2026", "Canaries, page 1"),
  timing: source("camacho-pelaez-first-rung-2026", "Figure 2 and section 4"),
  exposure: source("dominski-boes-lee-capabilities-v5-2026", "Tables 3, 4 and D.1"),
  oecd: source("oecd-employment-impact-ai-2026", "Figures 1 and 2"),
  korea: source("heo-jang-korea-youth-share-2026", "Tables 2 and 3, panel A"),
  swiss: source("bansak-geomatch-switzerland-2026", "Table 1, all cohorts"),
};

export const furtherReading = {
  industry: {
    ...source("furman-ai-and-jobs-so-far-2026", "Figure 1 and discussion of the December 2022 peak"),
    author: "Jason Furman", publication: "Econvitals", kind: "Industry analysis",
  },
  aging: {
    title: "Aging explains almost all of the drop in the employment-population ratio",
    url: "https://econvitals.org/briefings/morning-note/2026-11-25/",
    datePublished: "2026-11-25", author: "Jason Furman", publication: "Econvitals",
    kind: "Demographic analysis", locator: "Opening charts on aging and contributions by age and sex",
  },
  firstJob: {
    title: "AI Could Do My First Job. Not My Last.",
    url: "https://econvitals.org/posts/2026-11-01-ai-first-job/",
    datePublished: "2026-11-01", author: "Jason Furman", publication: "Econvitals",
    kind: "Personal essay", locator: "Discussion of junior staff and mentoring at the Council of Economic Advisers",
  },
};

const count = (x: number) => Math.abs(x).toLocaleString("en-US");
function signed(x: number, digits = 0) {
  return (x < 0 ? "−" : x > 0 ? "+" : "") + (digits ? Math.abs(x).toFixed(digits) : count(x));
}
const month = (period: string) => new Date(period + "-01T00:00:00Z").toLocaleDateString("en-US", {
  month: "short", year: "numeric", timeZone: "UTC",
});
const p = jobs.payroll.total, h = jobs.hires.total;
const bed = quarters.find(q => q.end === "Mar 2026")!;
const forecast = forecastHistories["overall-us-displacement"].points.find(q => q.date === checked)!;
const cuts = { attributed: 142393, total: 692510 };
const pay = { before: 11.38, after: 11.30 };
const productivity = { outputChangePct: 2.6, hoursChangePct: 0.2 };
const payrollPeriod = month(jobs.payroll.period);
const hiringPeriod = month(jobs.hires.period);

// Keep dated releases and raw units visible to both the page and API.
// New monthly payroll and hires readings follow the existing growth series.
export const readings = [
  {
    id: "employment", label: "Employment", kind: "Payroll estimate", period: payrollPeriod,
    display: signed(p.latest - p.yearAgo), unit: "U.S. jobs over 12 months",
    finding: "Total nonfarm payrolls changed by " + signed(p.latest - p.prior) + " jobs in the latest month.",
    calculation: count(p.latest) + " jobs minus " + count(p.yearAgo) + " a year earlier. Seasonally adjusted. The latest estimate is preliminary.",
    limit: "Payrolls count jobs. Growth in one industry can offset losses elsewhere.",
    inputs: p, source: { url: jobs.payroll.url, datePublished: jobs.payroll.published, publisher: "BLS", locator: "Employment Situation, Table B-1" },
  },
  {
    id: "hiring", label: "Hiring", kind: "Survey estimate", period: hiringPeriod,
    display: count(h.latest), unit: "U.S. hires in one month",
    finding: "Employers reported " + count(h.prior) + " hires the month before.",
    calculation: count(h.latest) + " minus " + count(h.prior) + " = " + signed(h.latest - h.prior) + " hires. Seasonally adjusted, preliminary.",
    limit: "Hires include replacements and rehires across nonfarm payrolls. They do not count newly created positions alone.",
    inputs: h, source: { url: jobs.hires.url, datePublished: jobs.hires.published, publisher: "BLS", locator: "Job Openings and Labor Turnover, Table 2" },
  },
  {
    id: "announcements", label: "Planned cuts", kind: "Employer announcements", period: "Jan–Nov 2026",
    display: count(cuts.attributed), unit: "announced cuts citing AI",
    finding: "U.S.-based employers cited AI in about one in five job cuts that Challenger tracked.",
    calculation: "142,393 ÷ 692,510 announced cuts = " + (100 * cuts.attributed / cuts.total).toFixed(1) + "%.",
    limit: "An employer can announce a plan before anyone leaves. The stated reason alone cannot establish how many people lost jobs because of AI.",
    inputs: cuts, source: source("challenger-november-2026", "Reasons for cuts, year to date"),
  },
  {
    id: "wages", label: "Real pay", kind: "Payroll estimate", period: "Nov 2026",
    display: signed(100 * (pay.after / pay.before - 1), 1) + "%", unit: "average hourly pay over 12 months",
    finding: "Inflation-adjusted hourly pay for U.S. private nonfarm employees fell over the year. It rose 0.3% in November alone.",
    calculation: "($11.30 ÷ $11.38 − 1) × 100, in 1982–84 dollars. Seasonally adjusted, preliminary.",
    limit: "The average changes with the mix of jobs. It cannot tell you what happened to one worker’s pay.",
    inputs: pay, source: source("bls-real-earnings-nov-2026", "Real Earnings, Table A-1"),
  },
  {
    id: "productivity", label: "Productivity", kind: "Revised estimate", period: "Q3 2026",
    display: signed(100 * ((100 + productivity.outputChangePct) / (100 + productivity.hoursChangePct) - 1), 1) + "%",
    unit: "output per hour over 12 months",
    finding: "In U.S. nonfarm businesses, output grew faster than hours worked.",
    calculation: "(1.026 ÷ 1.002 − 1) × 100, using rounded growth rates from the same quarter a year earlier.",
    limit: "Equipment, training and changes in the mix of industries can all affect productivity. This release gives no separate estimate for AI.",
    inputs: productivity, source: source("bls-productivity-q3-2026-revised", "Productivity and Costs, Table A1"),
  },
  {
    id: "creation", label: "Job creation", kind: "Workplace records", period: "Q1 2026",
    display: count(bed.gains * 1000), unit: "gross private job gains",
    finding: "U.S. workplaces that opened or expanded added jobs while others shrank or closed.",
    calculation: "5,900,000 at expanding workplaces plus 1,481,000 at new ones. Subtract " + count(bed.losses * 1000) + " losses for a net gain of " + count(bed.net * 1000) + ". Seasonally adjusted.",
    limit: "These quarterly changes cover all causes. The data arrive with a lag and can be revised.",
    inputs: { ...bed, unit: "thousands of jobs" }, source: source("bls-bed-2026-q1", "Business Employment Dynamics, Table A"),
  },
  {
    id: "forecast", label: "Forecast", kind: "Community forecast", period: "2030 vs. 2025",
    display: signed(forecast.value, 1) + "%", unit: "projected U.S. employment change",
    finding: "The middle half of the forecast spans −8.2% to +2.0%. That leaves room for employment to grow.",
    calculation: "Median of the recency-weighted forecast from 49 participants on December 25, 2026. The comparison uses BLS occupational employment across all occupations.",
    limit: "This forecast includes all causes and excludes self-employment. The range reflects forecasters’ uncertainty.",
    inputs: { medianPct: forecast.value, lowerQuartilePct: -8.2, upperQuartilePct: 2.0, forecasters: 49 },
    source: source("metaculus-labor-hub-2026-12-25", "Question 41008"),
  },
];

export const realityCheck = {
  checked, page: "https://jobsdata.ai/reality-check",
  comparison: {
    country: "United States", periods: ["Jan–Dec 2019", "Dec 2025–Nov 2026"],
    universe: "Civilian noninstitutional population by age, sex and bachelor’s degree or higher",
    method: "Mean of 12 monthly CPS shares in percent, weighted within month with PWSSWGT. Changes in percentage points. Person-months can include repeat respondents.",
    exposure: "EIG mean occupational score from 0 to 1 for employed people aged 22–29 during the second period only. Null means unavailable.",
    limitation: "Survey estimates. No sampling intervals calculated here. Comparisons cannot isolate causes.",
    cps, replication, groups: comparisons,
  },
  readings, evidence, furtherReading,
};
