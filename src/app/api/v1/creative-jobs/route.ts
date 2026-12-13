import { occupations, projectionSource } from "@/app/predictions/[slug]/creative-occupations";
import creative from "@/data/predictions/displacement/creative-industry.json";
import payrolls from "@/data/signals/bls_employment.json";
import { advertisingSeries, designSeries, lostWork } from "@/lib/creative-evidence";

export const dynamic = "force-static";

export function GET() {
  const sources = new Map(creative.sources.map(s=>[s.id,s]));
  const rows: (string | number)[][] = [[
    "Measure", "Group", "Date or period", "Value", "Unit", "Source",
    "Lower quartile", "Upper quartile", "Forecasters", "2025 jobs", "2035 jobs", "Average annual openings",
  ]];
  for (const h of creative.history) {
    rows.push(["2030 job forecast vs 2025", "U.S. designers on payrolls", h.date, h.value, "% change",
      sources.get(h.sourceIds[0])!.url, h.lowerQuartile, h.upperQuartile, h.forecasterCount, "", "", ""]);
  }
  for (const [id,source] of [[designSeries,"bls-ces-design-services"],[advertisingSeries,"bls-ces-advertising-pr"]]) {
    const jobs=payrolls.series.find(s=>s.id===id)!;
    const url=sources.get(source)!.url;
    for (const row of jobs.data) rows.push(["U.S. payroll jobs", jobs.name, row.month, Math.round(row.value*1000),
      "jobs, not seasonally adjusted", url, "", "", "", "", "", ""]);
  }
  for (const {id,group,share} of lostWork) {
    const study=sources.get(id)!;
    rows.push(["Reported losing work to AI", group, study.datePublished, share, "% of survey respondents in group",
      study.url, "", "", "", "", "", ""]);
  }
  for (const job of occupations) rows.push(["BLS occupation projection",job.title,"2025–2035",job.change,"% change",
    projectionSource,"","","",job.jobs2025,job.jobs2035,job.openings]);
  const body=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n")+"\r\n";
  return new Response(body,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="jobsdata-creative-jobs.csv"'}});
}
