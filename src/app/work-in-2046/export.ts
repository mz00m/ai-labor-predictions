import { jobs, project, roles, years } from "./model";
import { inputKeys, nameOf, type Scenario } from "./scenario";

type Row = (string | number)[];
// Each annual row carries all scenario inputs. Detailed careers are separate
// examples from the five BLS projections series, never added into OEWS totals.
export function exportPlan(runs: { label: string; scenario: Scenario }[]) {
  const rows: Row[] = [[
    "Plan","Preset","Year","Software benchmark hours (80%, capped)","Digital capability %",
    "Robot capability %","AI firms %","Robot firms %","Employment at AI firms %","Employment at robot firms %","Software cost (2026=100)","Robot cost (2026=100)",
    "Digital use (% of capable)","Physical use (% of capable)","Digital deployed (% of eligible)",
    "Physical deployed (% of eligible)",...inputKeys,
    "Scope","SOC","Occupation","2025 base jobs","Digital eligible hours per 100","Physical eligible hours per 100",
    "Demand index","Work without additional automation (job equivalents)","Shifted","Checks","Freed","Reused",
    "Work required (job equivalents)","Change vs base (%)","Difference vs no additional automation",
  ]];
  for (const {label, scenario} of runs) {
    const { paths, totals, input } = scenario;
    for (const [i,p] of paths.entries()) {
      const total = totals[i];
      const pre: Row = [
        label, nameOf(input) ?? "custom", p.year, p.digitalHours,100*p.digital,100*p.physical,
        100*p.digitalFirms,100*p.physicalFirms,100*p.digitalReach,100*p.physicalReach,p.softwareCost,p.robotCost,
        100*p.digitalUse,100*p.physicalUse,100*p.digital*p.digitalUse,100*p.physical*p.physicalUse,
        ...inputKeys.map(key=>input[key]),
      ];
      for (const g of [total,...total.groups]) {
        const detail = "socCode" in g;
        rows.push([...pre,detail?"OEWS group":"OEWS total",detail?g.socCode:"",detail?g.title:"All 22 groups",
          g.base,detail?g.digital:"",detail?g.physical:"",100*g.reference/g.base,g.reference,g.gross,
          g.checks,g.released,g.reused,g.required,g.change,g.gap]);
      }
      const y = years.find(year=>year===p.year);
      if (!y) continue;
      for (const role of roles) {
        const job = jobs[role];
        const calc = project(role,y,0,scenario);
        const ref = job.base * calc.volume / 100;
        rows.push([...pre,"Career example (separate)",job.soc,job.role,job.base,job.digital,job.physical,
          calc.volume,ref,ref*calc.gross/100,ref*calc.checks/100,ref*calc.saved/100,ref*calc.reused/100,
          calc.jobs,calc.index-100,calc.jobs-ref]);
      }
    }
  }
  return rows.map(row=>row.map(v=>'"'+(typeof v==="number"?Number(v.toFixed(6)):v.replaceAll('"','""'))+'"').join(",")).join("\r\n")+"\r\n";
}
