import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { groups, residentBase, residentMoe, project, roles, years, dates, jobs, countyMix } from "./model";
import { workers, minutes, schedule } from "./days";
import { GET } from "./forecast.csv/route";

describe("Work in 2046, December 2026 edition", () => {
  it("assigns every Allegheny occupation exactly once and joins split Census cells", () => {
    const source = JSON.parse(readFileSync("src/data/regional/county-occupation-employment.json", "utf8"));
    const county = source.counties.find((c: { fips: string }) => c.fips === "42003");
    expect([county.totalEmployment, county.employmentMoe]).toEqual([residentBase,residentMoe]);
    const raw: { slug: string; employment: number }[] = county.occupationGroups;
    expect(groups.flatMap(g=>g.codes).sort()).toEqual(raw.map(r=>r.slug).sort());
    for (const group of groups) {
      expect(raw.filter(r=>group.codes.includes(r.slug)).reduce((n,r)=>n+r.employment,0)).toBe(group.base);
    }
    expect(groups.reduce((n,g)=>n+g.base,0)).toBe(residentBase);
    expect(groups.some(g=>g.codes.includes("math") && g.codes.includes("computer-and-information-technology"))).toBe(true);
  });
  it("preserves every workforce total, with shares independent of total size", () => {
    for (const year of years) for (const growth of [0.9,1,1.1]) {
      const total = Math.round(residentBase * growth);
      const rows = countyMix(year,total);
      expect(rows.reduce((n,r)=>n+r.count,0)).toBe(total);
      expect(rows.reduce((n,r)=>n+r.after,0)).toBeCloseTo(100,10);
      expect(rows.map(g=>g.after)).toEqual(countyMix(year).map(g=>g.after));
      for (const row of rows) expect(Math.abs(row.after / 100 * total - row.count)).toBeLessThan(1);
    }
    const final = countyMix(2046);
    const share = (id:string) => final.find(g=>g.codes.includes(id))!.after;
    expect(share("healthcare")).toBeCloseTo(14.88,2);
    expect(share("office-and-administrative-support")).toBeCloseTo(6.72,2);
  });
  it("uses the 2025 baseline once and keeps stress tests separate from the point forecast", () => {
    expect(roles.map(r=>years.map(y=>Math.round(project(r,y).index)))).toEqual([[94,87,74],[106,107,113],[105,109,120],[106,111,122]]);
    for (const role of roles) for (const year of years) {
      const point = project(role,year);
      expect(project(role,year,30).jobs).toBeCloseTo(point.jobs*1.3);
      expect(project(role,year,-30).jobs).toBeCloseTo(point.jobs*0.7);
      expect(point.jobs).toBeCloseTo(jobs[role].base*point.volume*point.time/10000);
      expect(point.breakEven*point.time).toBeCloseTo(10000);
    }
  });
  it("accounts for every minute across 16 workdays without counting lunch as work", () => {
    for (const role of roles) for (const y of dates) {
      const day = workers[role].days[y];
      const items = schedule(role,y);
      expect(items).toHaveLength(9);
      expect(items[4].kind).toBe(-1);
      expect(items[4].from-items[0].from).toBe(240);
      expect(items[8].to-items[0].from).toBe(510);
      expect(minutes(day).reduce((a,b)=>a+b,0)).toBe(480);
      expect(day.blocks).toHaveLength(8);
    }
  });
  it("exports four national and nine county scenarios for each year",async()=>{
    const response = GET();
    expect(response.headers.get("content-type")).toContain("text/csv");
    const lines = (await response.text()).trim().split("\r\n");
    expect(lines).toHaveLength(40);
    for (const line of lines) expect(line.split('","')).toHaveLength(18);
    for (const y of years) expect(lines.filter(line=>line.includes('","'+y+'","'))).toHaveLength(13);
  });
});
