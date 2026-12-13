import { describe, expect, it } from "vitest";
import { filingMonths, firmIndustries, firmYears, newFirmFact } from "./new-firms";

describe("Census new employers", () => {
  it("uses national age-zero firms and the jobs they created", () => {
    const [us] = firmIndustries;
    expect(firmYears).toEqual([2019, 2020, 2021, 2022, 2023]);
    expect(us.years.slice(-2)).toEqual([[521312, 2499668], [508777, 2440753]]);
    expect(newFirmFact).toMatchObject({ count: "508,777", jobs: "2,440,753", period: "Year to March 2023" });
  });

  it("reconciles jobs with all 19 sectors without double-counting firms", () => {
    const [us, ...sectors] = firmIndustries;
    expect(new Set(sectors.map(row => row.code)).size).toBe(19);
    us.years.forEach(([firms, jobs], i) => {
      expect(sectors.reduce((n, row) => n + row.years[i][1], 0)).toBe(jobs);
      expect(sectors.reduce((n, row) => n + row.years[i][0], 0)).toBeGreaterThan(firms);
    });
    expect(sectors.find(row => row.code === "62")?.years[4]).toEqual([53738, 335287]);
  });

  it("keeps observed first payrolls separate from forecast ones", () => {
    expect(filingMonths).toEqual({ actual: "December 2023", prior: "October 2026", latest: "November 2026" });
    expect(firmIndustries[0]).toMatchObject({
      confirmed: [453867, 24413], prior: [500859, 27713], latest: [513508, 27360],
    });
    for (const sector of firmIndustries) {
      expect(sector.years).toHaveLength(firmYears.length);
      for (const [applications, employers] of [sector.confirmed, sector.prior, sector.latest]) {
        expect(employers).toBeGreaterThan(0);
        expect(applications).toBeGreaterThan(employers);
      }
    }
  });
});
