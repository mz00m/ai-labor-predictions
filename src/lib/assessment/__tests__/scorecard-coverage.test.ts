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
