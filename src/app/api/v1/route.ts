import { NextResponse } from "next/server";
import { getLastUpdated, getPredictionsByCategory } from "@/lib/data-loader";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  try {
    return NextResponse.json(
      {
        name: "jobsdata.ai Public API",
        version: "v1",
        description:
          "Free public access to the curated AI-and-work research catalog and chart datasets. Sources span government data, studies, industry analysis, and commentary.",
        lastUpdated: getLastUpdated(),
        endpoints: {
          realityCheck: {
            method: "GET",
            url: "https://jobsdata.ai/api/v1/reality-check",
            description: "U.S. employment by age, sex and education, with denominators, calculations and seven labor market indicators.",
          },
          researchChanges: {
            method: "GET",
            url: "https://jobsdata.ai/api/v1/research/changes",
            description: "Dated additions and logged revisions for currently public research. Dates are inclusive and reflect catalog events.",
            example: "https://jobsdata.ai/api/v1/research/changes?since=2026-12-25&limit=50",
            documentation: "https://jobsdata.ai/research-api.md",
          },
          researchSources: {
            method: "GET",
            url: "https://jobsdata.ai/api/v1/research/sources",
            description: "Search or export cataloged works with bibliographic metadata, identifiers, original links and chart provenance. Use the original publisher to verify findings.",
            documentation: "https://jobsdata.ai/research-api.md",
            example: "https://jobsdata.ai/api/v1/research/sources?q=early%20career&tier=1,2&limit=20",
            downloads: {
              csv: "https://jobsdata.ai/api/v1/research/sources?format=csv&limit=1000",
              cslJson: "https://jobsdata.ai/api/v1/research/sources?format=csl-json&limit=1000",
            },
          },
          laborMarketWatch: {
            method: "GET",
            url: "https://jobsdata.ai/api/v1/labor-market-watch",
            description: "Monthly seasonally adjusted BLS hires, layoffs and discharges, and job openings rates, with series IDs and release metadata. Not a measure of AI-caused job losses.",
            downloads: { csv: "https://jobsdata.ai/api/v1/labor-market-watch?format=csv" },
          },
          jobFinding: {
            method: "GET",
            url: "https://jobsdata.ai/api/v1/labor-market-watch/job-finding",
            description: "Monthly BLS CPS transitions from unemployment, as counts and shares of all three published destinations.",
            downloads: { csv: "https://jobsdata.ai/api/v1/labor-market-watch/job-finding?format=csv" },
          },
          listPredictions: {
            method: "GET",
            url: "https://jobsdata.ai/api/v1/predictions",
            description: "List research charts. Use seriesSummary for comparable readings. Mixed-study aggregates are retained only for compatibility.",
            parameters: {
              category: "Filter by category: displacement, wages, adoption, signals, exposure",
              fields: "Comma-separated list of fields to include (e.g., slug,title,seriesSummary)",
            },
          },
          getPrediction: {
            method: "GET",
            url: "https://jobsdata.ai/api/v1/predictions/{slug}",
            description:
              "Get full prediction data including history, overlays, and sources",
            example: "https://jobsdata.ai/api/v1/predictions/overall-us-displacement",
          },
        },
        categories: [
          { id: "displacement", label: "Job Displacement", count: getPredictionsByCategory("displacement").length },
          { id: "wages", label: "Wage Impact", count: getPredictionsByCategory("wages").length },
          { id: "adoption", label: "AI Adoption", count: getPredictionsByCategory("adoption").length },
          { id: "signals", label: "Corporate Signals", count: getPredictionsByCategory("signals").length },
          { id: "exposure", label: "Workforce Exposure", count: getPredictionsByCategory("exposure").length },
        ],
        evidenceTiers: [
          { tier: 1, label: "Research & primary data", weight: "4x" },
          { tier: 2, label: "Institutional Analysis", weight: "2x" },
          { tier: 3, label: "Journalism & Commentary", weight: "1x" },
          { tier: 4, label: "Informal & Social", weight: "0.5x" },
        ],
        attribution:
          "Link to the original publisher when citing research. Attribute jobsdata.ai when using its catalog or chart curation; source rights remain with their owners.",
        website: "https://jobsdata.ai",
      },
      { headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
