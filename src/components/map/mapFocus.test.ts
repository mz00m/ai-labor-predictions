import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { GeoFeature } from "./MapCanvas";
import { countyValue, MAP_HEIGHT, MAP_WIDTH, metroLabels, metrosInState, zoomTo } from "./mapFocus";

const read = (path: string) => JSON.parse(readFileSync(`src/data/${path}.json`, "utf8"));
const paths: (GeoFeature & { counties: string[] })[] = read("regional/us-msas-svg-paths").cbsas;
const metros = new Map(paths.map(m => [m.id, m]));
const areas: { cbsa: string; totalEmployment: number }[] = read("regional/msa-summary").areas;
const inNJ = metrosInState("34", areas, metros).map(m => metros.get(m.cbsa)!);
const states: GeoFeature[] = read("regional/us-states-svg-paths").states;

describe("focused map", () => {
  it("includes New York and Philadelphia via their New Jersey counties, largest metro first", () => {
    expect(inNJ.slice(0, 2).map(m => m.id)).toEqual(["35620", "37980"]);
    expect(inNJ.every(m => m.counties.some(id => id.startsWith("34")))).toBe(true);
  });

  it.each([360, 960])("anchors labels locally without collisions at %i px", width => {
    const counties: GeoFeature[] = read("regional/us-counties-svg-paths").counties;
    const local = counties.filter(c => c.id.startsWith("34"));
    const rows: { fips: string; totalEmployment: number }[] = read("risk/county-risk").counties;
    const jobs = new Map(rows.map(c => [c.fips, c.totalEmployment]));
    const camera = zoomTo(states.find(s => s.id === "34")!.bbox, 20);
    const labels = metroLabels(inNJ, local, id => jobs.get(id) ?? 0, camera, width);
    // Bergen County is the largest local member of the New York metro.
    const [x, y] = camera.project(local.find(c => c.id === "34003")!.centroid);
    expect(labels[0].id).toBe("35620");
    expect(labels[0].x).toBeCloseTo(x * width / MAP_WIDTH);
    expect(labels[0].y).toBeCloseTo(y * width / MAP_WIDTH);
    expect(labels.length).toBeGreaterThan(1);
    for (const [i, a] of labels.entries()) {
      for (const b of labels.slice(i + 1)) {
        expect(Math.abs(a.x - b.x) >= a.half + b.half || Math.abs(a.y - b.y) >= 36).toBe(true);
      }
    }
  });

  it("centers a tiny state and caps magnification", () => {
    const box = states.find(s => s.id === "44")!.bbox; // Rhode Island
    const camera = zoomTo(box, 20);
    const [l, t, r, b] = box;
    const [x, y] = camera.project([(l + r) / 2, (t + b) / 2]);
    expect(x).toBeCloseTo(MAP_WIDTH / 2);
    expect(y).toBeCloseTo(MAP_HEIGHT / 2);
    expect(camera.project([l + 1, t])[0] - camera.project([l, t])[0]).toBeCloseTo(20);
  });

  it("never substitutes county risk for state-only metrics or missing data", () => {
    const row = { weightedNetRisk100: 52, archetypeMix: { "automation-risk": 0.4234 } };
    expect(countyValue(row, "netRisk")).toBe(52);
    expect(countyValue(row, "atRiskShare")).toBe(42.3);
    expect(countyValue(row, "pctHigh")).toBeNull();
    expect(countyValue(row, "chatgptUse")).toBeNull();
    expect(countyValue(undefined, "netRisk")).toBeNull();
  });
});
