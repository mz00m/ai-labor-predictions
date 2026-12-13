import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { groups, residentBase, residentMoe, countyMix } from "./countyModel";
import { paces, project, roles, years, dates, jobs } from "./model";
import { nameOf, parseScenario, presetRuns, presets, runScenario, scenarioNames, writeScenario } from "./scenario";
import { workers, minutes, schedule } from "./days";
import { GET } from "./forecast.csv/route";

describe("Work in 2046, December 2026 edition", () => {
  it("matches the central case described in the methods and opening paragraph", () => {
    const { paths, totals } = presetRuns.central;
    const base = totals[0];
    const hours = (key: "digital" | "physical") =>
      Math.round(base.groups.reduce((sum, g) => sum + g.base * g[key], 0) / base.base);
    expect([hours("digital"), hours("physical")]).toEqual([32, 23]);
    expect(paths[0].physical).toBeCloseTo(0.24);
    expect(paths.find(point => point.year === 2031)!.digitalFirms).toBeGreaterThan(0.5);
    expect(presets.central).toMatchObject({ annualGrowth: 0.3, rework: 20, rebound: 50, rolloutYears: 3 });
  });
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
    for (const pace of paces) for (const year of years) for (const growth of [0.9,1,1.1]) {
      const total = Math.round(residentBase * growth);
      const rows = countyMix(year,total,pace);
      expect(rows.reduce((n,r)=>n+r.count,0)).toBe(total);
      expect(rows.reduce((n,r)=>n+r.after,0)).toBeCloseTo(100,10);
      expect(rows.map(g=>g.after)).toEqual(countyMix(year,residentBase,pace).map(g=>g.after));
      for (const row of rows) expect(Math.abs(row.after / 100 * total - row.count)).toBeLessThan(1);
    }
    const final = countyMix(2046);
    const share = (id:string) => final.find(g=>g.codes.includes(id))!.after;
    expect(share("healthcare")).toBeCloseTo(14.63,2);
    expect(share("office-and-administrative-support")).toBeCloseTo(6.98,2);
  });
  it("uses the 2025 baseline once and keeps stress tests separate from the point forecast", () => {
    expect(roles.map(r=>years.map(y=>Math.round(project(r,y).index)))).toEqual([[89,81,81],[96,94,112],[104,109,121],[104,108,116],[102,102,101]]);
    for (const role of roles) for (const year of years) {
      const point = project(role,year);
      expect(project(role,year,30).jobs).toBeCloseTo(point.jobs*1.3);
      expect(project(role,year,-30).jobs).toBeCloseTo(point.jobs*0.7);
      expect(point.jobs).toBeCloseTo(jobs[role].base*point.volume*(point.time+point.reused)/10000);
      expect(point.breakEven*(point.time+point.reused)).toBeCloseTo(10000);
    }
  });
  it("distinguishes what a robot can do from its use on the job", () => {
    for (const item of [...Object.values(jobs),...groups]) {
      expect(item.physical+item.digital).toBeLessThanOrEqual(100);
      expect(Math.min(item.physical,item.digital)).toBeGreaterThanOrEqual(0);
    }
    for (const role of roles) for (const y of years) {
      const [slow,central,fast] = paces.map(p=>project(role,y,0,p));
      expect(slow.index).toBeGreaterThan(central.index);
      expect(central.index).toBeGreaterThan(fast.index);
      expect(slow.volume).toBe(fast.volume);
      expect(fast.time).toBeGreaterThan(0);
      expect(central.withoutRobots-central.index).toBeCloseTo(central.volume*central.physicalSaved*0.5/100);
    }
  });
  it("accounts for every minute across 20 workdays without counting lunch as work", () => {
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
  it("holds capability fixed while changing the speed of adoption",()=>{
    const {delayed,fast} = presetRuns;
    expect(delayed.paths.map(p=>[p.digital,p.physical])).toEqual(fast.paths.map(p=>[p.digital,p.physical]));
    expect(delayed.paths[5].digitalUse).toBeLessThan(fast.paths[5].digitalUse);
    expect(delayed.totals[5].required).toBeGreaterThan(fast.totals[5].required);
    const allSaved = runScenario({...presets.central,rebound:100});
    expect(allSaved.paths).toEqual(presetRuns.central.paths);
    for(const row of allSaved.totals) expect(row.required).toBe(row.reference);
    for(const r of roles) expect(project(r,2036,0,allSaved).index).toBeCloseTo(jobs[r].volume[1]);
  });
  it("restores a custom scenario and rejects out-of-range parameters",()=>{
    for(const key of scenarioNames) expect(nameOf(presets[key])).toBe(key);
    const state = {...presets.fast,rebound:13,annualGrowth:-0.5};
    const params=new URLSearchParams("pace=slow&job=warehouse");
    writeScenario(params,state);
    expect(parseScenario(params)).toEqual(state);
    expect(params.get("job")).toBe("warehouse");
    expect(parseScenario(new URLSearchParams("pace=broken&digitalMonths=-4&rework=130&rolloutYears=Infinity"))).toEqual(presets.central);
  });
  it("exports annual totals, 22 groups and career examples without local figures",async()=>{
    const response = GET();
    expect(response.headers.get("content-type")).toContain("text/csv");
    const csv = await response.text();
    expect(csv).not.toMatch(/allegheny|"42003"|county|"NaN"|"Infinity"|"undefined"/i);
    const lines = csv.trim().split("\r\n");
    expect(lines).toHaveLength(1+4*(21*23+15));
    const width=lines[0].split('","').length;
    for (const line of lines) expect(line.split('","')).toHaveLength(width);
    for(const key of scenarioNames) expect(lines.filter(row=>row.includes('","'+key+'","'))).toHaveLength(498);
  });
});
