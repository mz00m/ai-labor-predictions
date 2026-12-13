import report from "@/data/jobs-and-hiring.json";

const { payroll, hires } = report;

const whole = new Intl.NumberFormat("en-US");
const month = new Intl.DateTimeFormat("en-US", {
  year: "numeric", month: "short", timeZone: "UTC",
});

function period(date: string, offset = 0) {
  const [year, m] = date.split("-").map(Number);
  return month.format(Date.UTC(year, m - 1 + offset));
}

export function signedCount(n: number) {
  return (n > 0 ? "+" : n < 0 ? "−" : "") + whole.format(Math.abs(n));
}

function payrollFact(field: "yearAgo" | "prior") {
  const delta = payroll.total.latest - payroll.total[field];
  const start = period(payroll.period, field === "yearAgo" ? -12 : -1);
  return {
    value: signedCount(delta),
    label: delta > 0 ? "U.S. jobs added, net" : "U.S. jobs, net change",
    period: start + "–" + period(payroll.period),
    url: payroll.url,
  };
}

export const jobGainsFact = payrollFact("yearAgo");
export const monthlyJobsFact = payrollFact("prior");
const growth = payroll.total.latest - payroll.total.yearAgo;
export const payrollComparison = {
  date: period(payroll.period),
  change: growth === 0 ? "as many jobs as" :
    whole.format(Math.abs(growth)) + (growth > 0 ? " more jobs than" : " fewer jobs than"),
};

export const hiringFact = {
  value: whole.format(hires.total.latest),
  label: "U.S. hires",
  period: period(hires.period),
  url: hires.url,
};

export const hiringComparison = {
  previous: period(hires.period, -12),
  previousCount: whole.format(hires.total.yearAgo),
  per100: hires.total.rate.toFixed(1),
};

// Both releases report the same eleven non-overlapping major sectors. Compare
// levels within each release so a revision can't change one endpoint alone.
type Measure = "year" | "month" | "hires" | "rate";

export function rankedIndustries(metric: Measure) {
  const rows = metric === "year" || metric === "month"
    ? Object.entries(payroll.sectors).map(([industry, row]) => ({
        industry, value: row.latest - (metric === "year" ? row.yearAgo : row.prior),
      }))
    : Object.entries(hires.sectors).map(([industry, row]) => ({
        industry, value: metric === "rate" ? row.rate : row.latest,
      }));
  return rows.sort((a, b) => b.value - a.value).map(({ industry, value }) => ({
    industry, value,
    display: metric === "hires" ? whole.format(value) :
      metric === "rate" ? value.toFixed(1) : signedCount(value),
  }));
}
