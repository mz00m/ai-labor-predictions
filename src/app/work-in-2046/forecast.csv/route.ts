import { countyMix, jobs, project, residentBase, roles, years } from "../model";

export const dynamic = "force-static";

// A single machine-readable file with explicit units and populations.
export function GET() {
  const rows: (string | number)[][] = [[
    "Edition","Area","Population","Occupation or group","SOC","Base period","Base count","Year",
    "Scenario count (calculated before presentation rounding)","Volume per 100","Paid time per unit (%)",
    "Jobs per 100","BLS 2035 projection (separate comparator)","Relative weight (base 100)",
    "Base share (%)","Scenario share (%)","Scenario resident total","Assumption",
  ]];
  for (const year of years) {
    for (const role of roles) {
      const job = jobs[role];
      const calc = project(role,year);
      rows.push(["2026-12-12","United States","Jobs",job.role,job.soc,"2025",job.base,year,
        Math.round(calc.jobs),calc.volume,calc.time,calc.index.toFixed(2),job.bls2035,"","","","",job.assumption]);
    }
    for (const g of countyMix(year)) {
      rows.push(["2026-12-12","Allegheny County, Pennsylvania","Employed civilian residents age 16+",g.label,"","2020–2024",
        g.base,year,g.count,"","","","",g.factors[years.indexOf(year)],g.before.toFixed(6),g.after.toFixed(6),residentBase,g.why]);
    }
  }
  const csv = rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n");
  return new Response(csv + "\r\n", { headers: {
    "content-type": "text/csv; charset=utf-8",
    "content-disposition": 'attachment; filename="jobsdata-work-2046.csv"',
  }});
}
