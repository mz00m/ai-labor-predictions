import { exportPlan } from "../export";
import { paceLabel, presetRuns, scenarioNames } from "../scenario";

export const dynamic = "force-static";

export function GET() {
  const csv = exportPlan(scenarioNames.map(name=>({label:paceLabel[name], scenario:presetRuns[name]})));
  return new Response(csv, { headers: {
    "content-type": "text/csv; charset=utf-8",
    "content-disposition": 'attachment; filename="jobsdata-us-scenarios.csv"',
  }});
}
