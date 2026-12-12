import { countyMix, jobs, project, residentBase, roles, years, paces, rates, savedFraction, saving } from "../model";

export const dynamic = "force-static";

export function GET() {
  const rows: (string | number)[][] = [[
    "Edition","Area","Population","Occupation or group","SOC","Base period","Base count","Year",
    "Scenario count","Volume per 100","Paid time per unit (%)","Jobs per 100","BLS 2035 projection (separate comparator)",
    "Relative weight (base 100)","Base share (%)","Scenario share (%)","Scenario resident total","Assumption",
    "Pace","Software candidate hours per 100","Robot candidate hours per 100",
    "Software capable (% of candidates)","Software used (% of capable)","Robots capable (% of candidates)","Robots used (% of capable)",
    "Net savings (% of automated time)","Software hours saved per 100","Robot hours saved per 100",
    "US jobs per 100 without new robots","Central county weight",
  ]];
  for (const pace of paces) for (const year of years) {
    const k = years.indexOf(year);
    const { software, robots } = rates[pace];
    function inputs(g: { digital: number; physical: number }) {
      return [pace,g.digital,g.physical,software.capable[k],software.used[k],robots.capable[k],robots.used[k],
        100 * savedFraction,saving(g.digital,"software",year,pace).toFixed(6),saving(g.physical,"robots",year,pace).toFixed(6)];
    }
    for (const role of roles) {
      const job = jobs[role];
      const calc = project(role,year,0,pace);
      rows.push(["2026-12-12","United States","Jobs",job.role,job.soc,"2025",job.base,year,
        Math.round(calc.jobs),calc.volume,calc.time.toFixed(6),calc.index.toFixed(6),job.bls2035,"","","","",job.assumption,
        ...inputs(job),calc.withoutRobots.toFixed(6),""]);
    }
    for (const g of countyMix(year,residentBase,pace)) {
      rows.push(["2026-12-12","Allegheny County, Pennsylvania","Employed civilian residents age 16+",g.label,"","2020–2024",
        g.base,year,g.count,"","","","",g.weight.toFixed(6),g.before.toFixed(6),g.after.toFixed(6),residentBase,g.why,
        ...inputs(g),"",g.factors[k]]);
    }
  }
  const csv = rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n");
  return new Response(csv + "\r\n", { headers: {
    "content-type": "text/csv; charset=utf-8",
    "content-disposition": 'attachment; filename="jobsdata-work-2046.csv"',
  }});
}
