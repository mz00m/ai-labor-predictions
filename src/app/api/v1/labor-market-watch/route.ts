import { NextRequest, NextResponse } from "next/server";
import snapshot from "@/data/labor-market-watch.json";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Expose-Headers": "Content-Disposition",
  "Cache-Control": "public, max-age=300, s-maxage=900",
};

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: cors });
}

export function GET(request: NextRequest) {
  const format = request.nextUrl.searchParams.get("format") ?? "json";
  if (format === "json") return NextResponse.json(snapshot, { headers: cors });
  if (format !== "csv") return NextResponse.json({ error: "Supported formats: json and csv." }, { status: 400, headers: cors });
  const rows = [
    "period,sector,bls_industry_code,preliminary,hires_pct_of_employment,layoffs_and_discharges_pct_of_employment,openings_pct_of_employment_plus_openings,hires_series_id,layoffs_series_id,openings_series_id,release_published_on,source",
    ...Object.entries(snapshot.sectors).flatMap(([key, sector]) => sector.observations.map((o) =>
      [o.period, key, sector.blsIndustryCode, o.preliminary, o.hires, o.layoffs, o.openings,
        sector.series.hires, sector.series.layoffs, sector.series.openings, snapshot.publishedOn, snapshot.source].join(","))),
  ];
  return new NextResponse(rows.join("\n") + "\n", { headers: {
    ...cors, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="jobsdata-labor-market-watch.csv"',
  } });
}
