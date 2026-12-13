import { describe, expect, it } from "vitest";
import { companyEvidence, companyHighlights, companyId, companyTopics, findCompanies, hiringStages } from "./company-evidence";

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

  it("links each featured finding to a matching report", () => {
    const anchors = companyEvidence.map(row => companyId(row.company));
    expect(new Set(anchors).size).toBe(anchors.length);
    expect(companyHighlights.map(item => item.topic)).toEqual(["Job gains", "Hiring", "New firms", "Job cuts"]);
    for (const item of companyHighlights) {
      const row = companyEvidence.find(row => row.company === item.company);
      expect(row?.topics).toContain(item.topic);
      expect(anchors).toContain(companyId(item.company));
    }
  });

  it("distinguishes hiring, staff growth, company launches and plans", () => {
    for (const row of companyEvidence) {
      expect(Boolean(row.hiring)).toBe(row.topics.includes("Hiring"));
      if (row.topics.includes("Job gains")) expect(row.topics).toContain("Headcount");
    }
    for (const stage of hiringStages) expect(findCompanies("", "Hiring", stage).length).toBeGreaterThan(0);
    expect(findCompanies("BofA", "Hiring", "Hired")[0].company).toBe("Bank of America");
    expect(findCompanies("BofA", "Job gains")).toHaveLength(0);
    expect(findCompanies("warehouse", "Hiring", "Hired")).toHaveLength(0);
    expect(findCompanies("warehouse", "Hiring", "Hiring plan")[0].company).toBe("Amazon");
    expect(findCompanies("startup", "New firms").map(row => row.company)).toEqual(["Periodic Labs", "AMI Labs"]);
    expect(findCompanies("chip", "Job gains").map(row => row.company)).toEqual(["NVIDIA", "Micron"]);
  });

  it("keeps a smaller support team separate from confirmed layoffs", () => {
    expect(findCompanies("Salesforce", "Job cuts")).toHaveLength(0);
    expect(findCompanies("Salesforce", "Headcount")).toHaveLength(1);
    expect(findCompanies("layoffs")).toEqual(findCompanies("", "Job cuts"));
  });
});
