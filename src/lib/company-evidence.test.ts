import { describe, expect, it } from "vitest";
import { companyEvidence, companyTopics, findCompanies } from "./company-evidence";

describe("company reports", () => {
  it("lists each company once, newest report first, with dated links", () => {
    expect(new Set(companyEvidence.map(row => row.company)).size).toBe(companyEvidence.length);
    for (const row of companyEvidence) {
      expect(row.sources.length).toBeGreaterThan(0);
      expect(row.topics.length).toBeGreaterThan(0);
      for (const { date, url } of row.sources) {
        expect(new Date(date).toISOString().slice(0,10)).toBe(date);
        expect(new URL(url).protocol).toBe("https:");
        expect(row.sources[0].date >= date).toBe(true);
      }
    }
    const latest = companyEvidence.map(row => row.sources[0].date);
    expect(latest).toEqual([...latest].sort().reverse());
  });

  it("matches job tasks and brand names together with the selected topic", () => {
    expect(findCompanies("  AGENTS customer ", "Hiring").map(row => row.company)).toEqual(["Klarna"]);
    expect(findCompanies("TurboTax")).toHaveLength(1);
    expect(findCompanies("warehouse", "Hiring")[0].company).toBe("Amazon");
    expect(findCompanies("PAYMENTS", "Job cuts").map(row => row.company)).toEqual(["Block"]);
    expect(findCompanies("unlisted company")).toEqual([]);
    expect(findCompanies("")).toEqual(companyEvidence);
    for (const topic of companyTopics) expect(findCompanies("", topic).length).toBeGreaterThan(0);
  });

  it("keeps a smaller support team separate from confirmed layoffs", () => {
    expect(findCompanies("Salesforce", "Job cuts")).toHaveLength(0);
    expect(findCompanies("Salesforce", "Headcount")).toHaveLength(1);
    expect(findCompanies("layoffs")).toEqual(findCompanies("", "Job cuts"));
  });
});
