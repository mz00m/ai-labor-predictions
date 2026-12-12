import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/assessment/occupation-match/route";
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
