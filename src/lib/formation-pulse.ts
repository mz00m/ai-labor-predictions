// National, unadjusted Census BFS monthly totals: sum Jan–Nov for each
// comparison year. The previous full-year high is the sum of all 12 months
// of 2025 (series begins July 2004). Snapshot: December 2026 release.
export const applicationPulse = {
  through: "November 2026",
  comparisonWindow: "January–November",
  totals: [[2025, 5261651], [2026, 5763799]],
  priorFullYearHigh: 5696742,
  projectedFirstPayrolls: [270591, 306229],
  sources: {
    applications: "https://fred.stlouisfed.org/data/BABATOTALNSAUS",
    projections: "https://fred.stlouisfed.org/data/BFPBF4QTOTALNSAUS",
  },
} as const;

// BLS BED Tables 5 and 6: private establishments less than one year old,
// and their employment, as of March. These are locations, not firm births.
export const workplacePulse = {
  benchmarks: [[2019, 770523], [2022, 1065228], [2025, 976437], [2026, 969316]],
  latestJobs: 3463067,
  sources: {
    workplaces: "https://www.bls.gov/bdm/us_age_naics_00_table5.txt",
    jobs: "https://www.bls.gov/bdm/us_age_naics_00_table6.txt",
  },
} as const;

export function percentChange(prior: number, current: number) {
  return 100 * (current / prior - 1);
}

const latestApplications = applicationPulse.totals[1][1];
export const applicationHomepageFact = {
  value: (latestApplications / 1e6).toFixed(2) + "M",
  period: "Jan–Nov 2026 · record high",
};
