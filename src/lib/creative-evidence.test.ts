import { describe, expect, it } from "vitest";
import { creativePayrolls, lostWork, CREATIVE_SLUG, designSeries } from "./creative-evidence";
import { computeAggregate } from "./prediction-stats";
import { getPredictionBySlug } from "./data-loader";
import { GET } from "@/app/api/v1/creative-jobs/route";
import creative from "@/data/predictions/displacement/creative-industry.json";
import payrolls from "@/data/signals/bls_employment.json";
import registry from "@/data/confirmed-sources.json";

describe("creative work", () => {
  it("tracks one forecast over time without averaging it with freelance or agency evidence", () => {
    const prediction=getPredictionBySlug(CREATIVE_SLUG)!;
    expect(creative.history.every((p,i,arr)=>p.dataType==="projected" && p.sourceIds.length===1 &&
      p.sourceIds[0]==="metaculus-designers-2030" && p.lowerQuartile<=p.value && p.value<=p.upperQuartile &&
      p.forecasterCount>0 && (!i || p.date.slice(0,7)>arr[i-1].date.slice(0,7)))).toBe(true);
    expect(creative.history.find(p=>p.date==="2026-12-12")).toMatchObject({value:-5.7,forecasterCount:37,lowerQuartile:-18.7,upperQuartile:3.5});
    expect(computeAggregate(prediction,[1,2,3,4]).mean).toBe(creative.history.at(-1)!.value);
    expect(prediction.currentValue).toBe(creative.history.at(-1)!.value);
  });
  it("compares payroll counts with the same month last year, never using a neighboring month as a substitute", () => {
    const rows=creativePayrolls(payrolls.series);
    const nov=rows.find(row=>row.month==="2026-11")!;
    expect(nov).toMatchObject({previous:"2025-11",design:155300,oldDesign:151100,advertising:480300,oldAdvertising:485600});
    expect(nov.designPct).toBeCloseTo(2.78,2);
    expect(nov.adPct).toBeCloseTo(-1.09,2);
    const missing=payrolls.series.map(s=>s.id===designSeries?{...s,data:s.data.filter(d=>d.month!=="2025-11")}:s);
    expect(creativePayrolls(missing).some(row=>["2025-11","2026-11"].includes(row.month))).toBe(false);
  });
  it("links every survey to the verified public source",()=>{
    for (const sample of lostWork) {
      const record=creative.sources.find(s=>s.id===sample.id)!;
      expect(registry.sources[sample.id as keyof typeof registry.sources]).toMatchObject({url:record.url,verified:true});
    }
  });
  it("preserves each chart’s units and time periods in the download",async()=>{
    const rows=(await GET().text()).trim().split("\r\n").map(line=>line.split('","'));
    expect(rows.every(row=>row.length===12)).toBe(true);
    expect(rows.filter(row=>row[0].includes("2030 job forecast"))).toHaveLength(creative.history.length);
    expect(rows.filter(row=>row[0].includes("BLS occupation"))).toHaveLength(13);
    expect(rows.some(row=>row[2]==="2026-11" && row[3]==="155300")).toBe(true);
  });
});
