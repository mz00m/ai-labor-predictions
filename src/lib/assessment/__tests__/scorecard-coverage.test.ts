import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/assessment/occupation-match/route";
import { ALL_TOOLS } from "@/data/tools";
import { OCCUPATION_TOOLS } from "@/data/tools/occupational";
import risk from "@/data/risk/occupation-risk.json";
import { getOccupationBySlug, getScorecard, getScorecardSlugs } from "../scorecard";

async function preview(title: string) {
  const query = new URLSearchParams({ q: title, sector: "education" });
  const response = await GET(new NextRequest("https://jobsdata.ai/api/assessment/occupation-match?" + query));
  return (await response.json()).results;
}

describe("assessment activity coverage", () => {
  it("keeps unrated titles available as profiles without inventing task shares or savings", async () => {
    for (const job of risk.unrated) {
      expect(getOccupationBySlug(job.slug)?.title).toBe(job.title);
      expect(getScorecard(job.slug)).toBeNull();
      expect(await preview(job.title)).toEqual([]);
    }
  });

  it("uses all activities contributing to the breakdown for a rated job", async () => {
    expect(getScorecardSlugs().sort()).toEqual(risk.occupations.map(o => o.slug).sort());
    const card = getScorecard("registered-nurses")!;
    expect(card.taskCount).toBe(41);
    const [result] = await preview(card.title);
    expect(result.slug).toBe(card.slug);
    expect(result.taskBreakdown).toEqual(card.taskBreakdown);
    expect(Object.values(card.taskBreakdown).reduce((sum, n) => sum + n, 0)).toBeCloseTo(1);
  });
});

describe("assessment catalog disclosures", () => {
  it("counts distinct catalog entries with valid check dates", () => {
    for (const entries of [ALL_TOOLS, OCCUPATION_TOOLS]) {
      expect(entries.length).toBeGreaterThan(0);
      expect(new Set(entries.map(t => t.id)).size).toBe(entries.length);
      for (const { lastVerified } of entries) {
        expect(new Date(lastVerified).toISOString().slice(0, 10)).toBe(lastVerified);
      }
    }
  });

  it("keeps each scorecard price attached to its own catalog date", () => {
    const shown = getScorecardSlugs().flatMap(slug => getScorecard(slug)!.tools);
    expect(shown.length).toBeGreaterThan(0);
    for (const tool of shown) {
      const entry = OCCUPATION_TOOLS.find(t => t.url === tool.url && t.name === tool.name);
      expect(tool.lastVerified).toBe(entry?.lastVerified);
      expect(tool.pricingDetails).toBe(entry?.pricingDetails);
    }
  });
});

describe("tools by job", () => {
  it("distinguishes specific occupations from group examples and gaps", () => {
    const examples = getScorecard("court-reporters")!.tools;
    expect(examples).toContainEqual(expect.objectContaining({ name: "Verbit Legal Capture", match: "occupation" }));
    expect(examples.some(t => t.name === "Harvey")).toBe(false);
    expect(getScorecard("economists")!.tools).toContainEqual(expect.objectContaining({ name: "Elicit", match: "category" }));
    expect(getScorecard("cashiers")!.tools).toEqual([]);
  });

  it("shows specific matches first and never leaks a restricted product across its group", () => {
    const catalog = new Map(OCCUPATION_TOOLS.map(t => [t.url, t]));
    for (const slug of getScorecardSlugs()) {
      const card = getScorecard(slug)!;
      let groupSeen = false;
      for (const tool of card.tools) {
        const record = catalog.get(tool.url)!;
        expect(tool.vendorCheck).toEqual(record.vendorCheck);
        if (tool.match === "occupation") {
          expect(groupSeen).toBe(false);
          expect(record.occupationSlugs).toContain(slug);
        } else {
          groupSeen = true;
          expect(record.occupationSlugs).toBeUndefined();
          expect(record.occupationCategories).toContain(card.category);
        }
      }
    }
  });

  it("discloses the AWS transition separately from the catalog review", () => {
    const tool = getScorecard("software-developers")!.tools.find(t => t.name.startsWith("Amazon Q"))!;
    expect(tool.pricingDetails).toContain("May 15, 2026");
    expect(tool.description).toContain("April 30, 2027");
    expect(tool.url).toContain("aws.amazon.com/blogs/");
    expect(tool.vendorCheck?.subject).toBe("Access");
    expect(tool.lastVerified).toBe("2026-07-27");
  });
});
