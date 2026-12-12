import { adoptionLabel, coverage, series, source } from "../industry";

export function GET() {
  const header = "quarter,jolts_industry,btos_industry,firm_ai_use_pct_excluding_dont_know,monthly_hires_rate_pct_sa,monthly_layoffs_discharges_rate_pct_sa,btos_scope,btos_partial_period,adoption_source,labor_source";
  const rows = Object.entries(series).flatMap(([name, data]) => data.map(row => [
    row.quarter, `"${name}"`, `"${adoptionLabel(name)}"`, row.adoption, row.hires, row.layoffs,
    row.quarter < "2025 Q4" ? "Producing goods or services" : "Any business function",
    coverage(row.quarter), source.study, row.quarter === "2026 Q3" ? source.revision : source.study,
  ].join(",")));
  return new Response([header, ...rows, ""].join("\r\n"), { headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": 'attachment; filename="jobsdata-industry-rates.csv"',
  } });
}
