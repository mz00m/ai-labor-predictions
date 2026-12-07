import { NextRequest, NextResponse } from "next/server";
import snapshot from "@/data/worker-flows.json";
import { destinations, flowShares } from "@/lib/job-finding";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Expose-Headers": "Content-Disposition",
  "Cache-Control": "public, max-age=300, s-maxage=900",
};

export function OPTIONS() { return new NextResponse(null, { status: 204, headers: cors }); }

export function GET(request: NextRequest) {
  const format = request.nextUrl.searchParams.get("format") ?? "json";
  if (format === "json") return NextResponse.json({
    ...snapshot, shareDenominator: "Sum of the three seasonally adjusted destinations from unemployment",
    observations: snapshot.observations.map(row => ({ ...row, sharesPct: flowShares(row) })),
  }, { headers: cors });
  if (format !== "csv") return NextResponse.json({ error: "Supported formats: json and csv." }, { status: 400, headers: cors });
  const rows = [
    "destination_month,found_work_thousands,still_unemployed_thousands,left_labor_force_thousands,found_work_pct,still_unemployed_pct,left_labor_force_pct,data_available,release_date,source",
    ...snapshot.observations.map(row => {
      const shares = flowShares(row);
      return [row.period, ...destinations.map(k => row[k] ?? ""), ...destinations.map(k => shares?.[k].toFixed(1) ?? ""), Boolean(shares), snapshot.publishedOn, snapshot.source].join(",");
    }),
  ];
  return new NextResponse(rows.join("\n") + "\n", { headers: { ...cors,
    "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="jobsdata-worker-flows.csv"',
  } });
}
