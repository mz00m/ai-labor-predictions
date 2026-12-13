import data from "@/data/new-firms.json";

export const firmSources = {
  ...data.sources,
  definitions: "https://www.census.gov/programs-surveys/bds/documentation/methodology.html",
  reports: "https://www.census.gov/econ/bfs/data/historic.html",
};

const month = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
export const filingMonths = {
  actual: month.format(new Date(data.actual)),
  prior: month.format(new Date(data.prior)),
  latest: month.format(new Date(data.latest)),
};

// Each annual row pairs age-zero firms with jobs created, March to March.
// Filing months pair applications with first payrolls within a year.
// Only the "confirmed" month uses observed outcomes. See scripts/build_new_firms.py.
export const firmYears = data.years;
export const firmIndustries = data.industries;
export const firmYear = firmYears[firmYears.length - 1];
const [firms, jobs] = firmIndustries[0].years[firmYears.length - 1];

export const newFirmFact = {
  count: firms.toLocaleString("en-US"),
  jobs: jobs.toLocaleString("en-US"),
  label: "New U.S. employer firms",
  period: "Year to March " + firmYear,
  url: firmSources.firms,
};
