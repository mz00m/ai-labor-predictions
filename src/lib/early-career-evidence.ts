import { getWeeklyReport } from "./weekly-report";

// One dated, same-employer comparison. Keep this separate from the June
// exposure gap and the hiring ratio in Ramani and Zhang, Table 3A.
export const payrollIssue = getWeeklyReport("2026-11-21")!;
export const payroll = payrollIssue.comparison;
export const octoberDecline = payroll.values.at(-1)![1];
export const payrollLimit = "The payroll data can’t tell us how much of the decline, if any, AI caused.";
export const hiringPaper = "https://whitneyzhang.com/adversarial-hiring/";
export const hiringContext = "/predictions/early-career-employment-decline#early-career-causes";
