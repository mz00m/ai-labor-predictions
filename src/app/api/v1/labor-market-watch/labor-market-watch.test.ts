import { NextRequest } from "next/server";
import { expect, test } from "vitest";
import snapshot from "@/data/labor-market-watch.json";
import { GET, OPTIONS } from "./route";

const path = "https://jobsdata.ai/api/v1/labor-market-watch";

test("every series is monthly, aligned across sectors, and suitable for comparison", () => {
  const dates = snapshot.sectors.national.observations.map((o) => o.period);
  expect(dates[dates.length - 1]).toBe(snapshot.latestPeriod);
  expect(dates.length).toBeGreaterThanOrEqual(36);
  const ids: string[] = [];
  const ordinal = (m: string) => Number(m.slice(0, 4)) * 12 + Number(m.slice(-2));
  expect(dates.every((m, i) => !i || ordinal(m) - ordinal(dates[i - 1]) === 1)).toBe(true);
  for (const sector of Object.values(snapshot.sectors)) {
    expect(sector.observations.map((o) => o.period)).toEqual(dates);
    expect(sector.observations.every((o) => [o.hires, o.layoffs, o.openings].every((p) => Number.isFinite(p) && p >= 0 && p <= 100))).toBe(true);
    ids.push(...Object.values(sector.series));
  }
  expect(new Set(ids).size).toBe(9);
  expect(snapshot.denominators.hires).toBe(snapshot.denominators.layoffs);
  expect(snapshot.denominators.openings).not.toBe(snapshot.denominators.hires);
  expect(snapshot.source).toMatch(/^https:\/\/www\.bls\.gov\/news\.release\/archives\/jolts_\d+\.htm$/);
});

test("JSON and CSV preserve observations, original series IDs and release provenance", async () => {
  const response = GET(new NextRequest(path));
  expect(response.headers.get("access-control-allow-origin")).toBe("*");
  expect(await response.json()).toEqual(snapshot);
  const csvResponse = GET(new NextRequest(path + "?format=csv"));
  expect(csvResponse.headers.get("content-type")).toContain("text/csv");
  const csv = (await csvResponse.text()).trim().split("\n");
  expect(csv).toHaveLength(1 + Object.values(snapshot.sectors).reduce((n, s) => n + s.observations.length, 0));
  expect(csv.slice(1).every((line) => line.endsWith("," + snapshot.source))).toBe(true);
  expect(csv.join("\n")).toContain(snapshot.sectors.professional.series.layoffs);
  expect(GET(new NextRequest(path + "?format=xml")).status).toBe(400);
  expect(OPTIONS().status).toBe(204);
});
