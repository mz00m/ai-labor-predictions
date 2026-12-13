import { NextRequest, NextResponse } from "next/server";
import { getPredictionBySlug } from "@/lib/data-loader";
import { predictionExport } from "../prediction-export";

export const revalidate = 3600;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(_request: NextRequest, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  try {
    const prediction = getPredictionBySlug(params.slug);

    if (!prediction) {
      return NextResponse.json(
        {
          error: "Prediction not found",
          availableSlugs: "See https://jobsdata.ai/api/v1/predictions for all available slugs",
        },
        { status: 404, headers: CORS_HEADERS }
      );
    }

    const { aggregate, archiveAggregate, seriesSummary, series } = predictionExport(prediction);
    const result = {
      slug: prediction.slug,
      title: prediction.title,
      description: prediction.description,
      category: prediction.category,
      unit: prediction.unit,
      timeHorizon: prediction.timeHorizon,
      aggregationMethod: prediction.aggregationMethod || "weighted",
      evidenceContext: {
        publicEvidenceUrl: `https://jobsdata.ai/predictions/${prediction.slug}`,
        archiveAggregate,
        caveat: archiveAggregate
          ? "The v1 aggregate is retained only for compatibility. Do not interpret its values or trend as a common outcome. Read the individual study findings and scope."
          : prediction.disclaimer ?? "Only entries marked inChartSeries share a measure and denominator. A forecast records expectations at that date.",
      },
      aggregate,
      seriesSummary,
      comparablePublicPointCount: series.length,
      history: prediction.history.map((h) => ({
        date: h.date,
        inChartSeries: series.includes(h),
        finding: h.finding ?? null,
        referenceStart: h.referenceStart,
        publishedOn: h.publishedOn,
        standardErrorPP: h.standardErrorPP,
        surveyCycle: h.surveyCycle,
        value: h.value,
        confidenceLow: h.confidenceLow ?? null,
        confidenceHigh: h.confidenceHigh ?? null,
        evidenceTier: h.evidenceTier,
        metricType: h.metricType ?? null,
        dataType: h.dataType ?? null,
        isProxy: h.isProxy ?? false,
        proxyContext: h.proxyContext ?? null,
        sourceIds: h.sourceIds,
        sampleSize: h.sampleSize ?? null,
      })),
      overlays: (prediction.overlays ?? []).map((o) => ({
        date: o.date,
        direction: o.direction,
        label: o.label,
        sourceIds: o.sourceIds,
        evidenceTier: o.evidenceTier,
      })),
      sources: prediction.sources.map((s) => ({
        id: s.id,
        title: s.title,
        publisher: s.publisher,
        url: s.url,
        evidenceTier: s.evidenceTier,
        datePublished: s.datePublished,
        accessNote: s.accessNote,
      })),
      sourceCount: prediction.sources.length,
      url: `https://jobsdata.ai/predictions/${prediction.slug}`,
      _links: {
        self: `https://jobsdata.ai/api/v1/predictions/${prediction.slug}`,
        collection: "https://jobsdata.ai/api/v1/predictions",
      },
    };

    return NextResponse.json(result, { headers: CORS_HEADERS });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
