import { NextRequest, NextResponse } from "next/server";
import { getAllPredictions } from "@/lib/data-loader";
import { getLastUpdated } from "@/lib/data-loader";
import { predictionExport } from "./prediction-export";

export const revalidate = 3600;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const category = searchParams.get("category");
    const fields = searchParams.get("fields")?.split(",").filter(Boolean);

    let predictions = getAllPredictions();

    // Filter by category
    if (category) {
      predictions = predictions.filter((p) => p.category === category);
    }

    const result = predictions.map((p) => {
      const { aggregate, seriesSummary, archiveAggregate, latestDataPoint } = predictionExport(p);

      const full = {
        slug: p.slug,
        title: p.title,
        category: p.category,
        unit: p.unit,
        timeHorizon: p.timeHorizon,
        aggregate,
        archiveAggregate,
        seriesSummary,
        sourceCount: p.sources.length,
        dataPointCount: p.history.length,
        latestDataPoint,
        url: `https://jobsdata.ai/predictions/${p.slug}`,
        apiUrl: `https://jobsdata.ai/api/v1/predictions/${p.slug}`,
      };

      // Field filtering
      if (fields && fields.length > 0) {
        const filtered: Record<string, unknown> = { slug: full.slug };
        for (const f of fields) {
          if (f in full) {
            filtered[f] = (full as Record<string, unknown>)[f];
          }
        }
        return filtered;
      }

      return full;
    });

    return NextResponse.json(
      {
        predictions: result,
        count: result.length,
        lastUpdated: getLastUpdated(),
        caveat: "Use seriesSummary for comparable readings. When archiveAggregate is true, the legacy aggregate mixes incompatible measures. A latestDataPoint can be a proxy or forecast. Check its type, source and definition.",
        _links: {
          self: "https://jobsdata.ai/api/v1/predictions",
          docs: "https://jobsdata.ai/api/v1",
        },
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
