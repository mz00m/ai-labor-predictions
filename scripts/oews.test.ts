import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const data = (name: string) => JSON.parse(readFileSync("src/data/" + name + ".json", "utf8"));
const links = data("bls-occupation-crosswalk").bySoc;
const model = data("risk/occupation-risk");
type Score = { slug: string; netRisk100: number; archetype: string };
const rated = new Map<string, Score>(model.occupations.map((o: Score) => [o.slug, o]));

it("links state employment by detailed SOC and counts only published jobs in scored profiles", () => {
  const states = data("regional/state-occupation-employment").states;
  const summary = data("risk/state-risk").states;
  expect(states).toHaveLength(51);
  expect(links["15-1241"].slug).toBe("computer-network-architects");
  expect(links["17-1011"].slug).toBe("architects");
  expect(links["41-1011"]).toBeUndefined(); // Retail supervisors cannot be assigned to retail sales workers.
  for (const state of states) {
    const row = summary.find((s: { fips: string }) => s.fips === state.fips);
    const perProfile = new Map<string, number>();
    let direct = 0;
    let flagged = 0;
    const stale: string[] = [];
    for (const { soc, slug, employment } of state.occupations) {
      if ((links[soc]?.slug ?? null) !== slug) stale.push(soc);
      const score = rated.get(slug);
      if (!score || !employment) continue;
      direct += employment;
      if (score.archetype === "automation-risk") flagged += employment;
      perProfile.set(slug, (perProfile.get(slug) ?? 0) + employment);
    }
    expect(stale).toEqual([]);
    expect(row.matchedEmployment).toBe(direct);
    expect(row.archetypeMix["automation-risk"]).toBeCloseTo(flagged / direct, 10);
    const titles = row.topRiskOccupations;
    expect(new Set(titles.map((o: Score) => o.slug)).size).toBe(titles.length);
    for (const title of titles) expect(title.employment).toBe(perProfile.get(title.slug));
  }
});

it("retains the detailed job title and the linked profile score for metro and nonmetro rows", () => {
  const metros = data("regional/msa-occupation-employment");
  const nonmetro = data("regional/nonmetro-by-state");
  expect(metros.modelGeneratedAt).toBe(model.generatedAt);
  expect(nonmetro.modelGeneratedAt).toBe(model.generatedAt);
  expect(metros.areas).toHaveLength(393);
  expect(Object.keys(nonmetro.states)).toHaveLength(51);
  const stale: string[] = [];
  for (const area of [...metros.areas, ...Object.values(nonmetro.states)]) {
    for (const line of area.topOccupations) {
      const link = links[line.soc];
      if (link?.slug !== line.slug || link.title.toLowerCase() !== line.title.toLowerCase() ||
          rated.get(line.slug)?.netRisk100 !== line.netRisk100 || line.employment <= 0 ||
          line.share !== Math.round(10_000 * line.employment / area.totalEmployment) / 100) {
        stale.push(line.soc);
      }
    }
  }
  expect(stale).toEqual([]);
});

it("keeps county geography without importing regional title counts", () => {
  const { counties } = data("regional/county-occupation-employment");
  const { countyToCbsa } = data("regional/cbsa-county-crosswalk");
  expect(counties).toHaveLength(3222);
  expect(counties.filter((county: { fips: string; parentCbsa: string | null }) =>
    county.parentCbsa !== (countyToCbsa[county.fips] ?? null) ||
    "imputedDetailedSource" in county || "imputedDetailedOccupations" in county
  )).toHaveLength(0);
});
