import { describe, expect, it } from "vitest";
import report from "@/data/jobs-and-hiring.json";
const { payroll, hires } = report;
import {
  hiringFact, jobGainsFact, monthlyJobsFact, rankedIndustries, signedCount,
} from "./jobs-and-hiring";

describe("BLS payrolls and hiring", () => {
  it("uses the seasonally adjusted national rows and compares payrolls within one vintage", () => {
    expect(payroll.total).toEqual({ yearAgo: 158449000, prior: 159215000, latest: 159209000 });
    expect(jobGainsFact).toMatchObject({ value: "+760,000", period: "Nov 2025–Nov 2026" });
    expect(monthlyJobsFact).toMatchObject({ value: "−6,000", period: "Oct 2026–Nov 2026" });
    expect(hiringFact).toMatchObject({ value: "5,365,000", period: "Oct 2026" });
    expect(jobGainsFact.url).toContain("empsit_12042026.htm#ces_table1");
    expect(hiringFact.url).toContain("jolts_12012026.htm#jolts_table2");
    expect(signedCount(0)).toBe("0");
  });

  it("covers all industries without counting their subsectors twice", () => {
    expect(Object.keys(payroll.sectors)).toEqual(Object.keys(hires.sectors));
    for (const data of [payroll, hires]) {
      expect(Object.keys(data.sectors)).toHaveLength(11);
      for (const key of ["prior", "yearAgo", "latest"] as const) {
        const sum = Object.values(data.sectors).reduce((acc, row) => acc + row[key], 0);
        // Levels are rounded to the nearest thousand separately.
        expect(Math.abs(sum - data.total[key])).toBeLessThanOrEqual(6000);
      }
    }
  });

  it("sorts net gains, new hires and hires per 100 jobs independently", () => {
    expect(rankedIndustries("year")[0]).toMatchObject({ industry: "Private education and health services", value: 482000 });
    expect(rankedIndustries("month")[0]).toMatchObject({ industry: "Private education and health services", value: 24000 });
    expect(rankedIndustries("month").at(-1)).toMatchObject({ industry: "Leisure and hospitality", display: "−31,000" });
    expect(rankedIndustries("hires")[0]).toMatchObject({ industry: "Trade, transportation, and utilities", display: "1,074,000" });
    expect(rankedIndustries("rate")[0]).toMatchObject({ industry: "Leisure and hospitality", display: "5.9" });
    expect(hires.total.rate).toBe(3.4);
  });
});
