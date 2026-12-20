// The December source revises prior months. Do not splice in the November issue.
export const payrollSource = "https://digitaleconomy.stanford.edu/app/uploads/2026/12/AIEI_MU_Dec26.pdf";
export const payroll = { values: [["May 2026", 3.9], ["Oct 2026", 4.0], ["Nov 2026", 4.2]] as const, leastExposed: 1.3, source: { id: "stanford-del-indicators-december-2026" as const } };
export const latestDecline = payroll.values.at(-1)![1];
export const payrollIssue = { summary: "At the U.S. employers tracked in ADP payrolls, November 2026 employment for ages 22–25 was 4.2% lower than a year earlier in the most AI-exposed jobs, versus 1.3% lower in the least exposed. The data can’t isolate AI’s role." };
export const payrollLimit = "The payroll data can’t tell us how much of the decline, if any, AI caused.";
export const hiringPaper = "https://whitneyzhang.com/adversarial-hiring/";
export const hiringContext = "/predictions/early-career-employment-decline#early-career-causes";
