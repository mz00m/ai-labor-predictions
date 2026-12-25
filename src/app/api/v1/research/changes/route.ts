import { NextRequest, NextResponse } from "next/server";
import confirmedSources from "@/data/confirmed-sources.json";
import revisions from "@/data/source-content-revisions.json";
import { getAllPredictions } from "@/lib/data-loader";
import { CATALOG_VERSION } from "@/lib/research-catalog";
import { buildChanges, changesPage } from "@/lib/research-changes";

export const dynamic = "force-dynamic";

const feed = buildChanges(Object.values(confirmedSources.sources),
  new Set(getAllPredictions().map(p => p.slug)), revisions);
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Expose-Headers": "Link, X-Total-Count, X-Catalog-Version, X-Catalog-Updated",
  "X-Catalog-Version": CATALOG_VERSION,
  "X-Catalog-Updated": confirmedSources.lastUpdated,
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers });
}

export async function HEAD(request: NextRequest) {
  const response = await GET(request);
  return new NextResponse(null, { status: response.status, headers: response.headers });
}

export async function GET(request: NextRequest) {
  try {
    const page = changesPage(feed, request.nextUrl.searchParams);
    const response = NextResponse.json({
      version: CATALOG_VERSION, catalogUpdated: confirmedSources.lastUpdated, ...page,
    }, { headers });
    response.headers.set("Cache-Control", "public, max-age=300, s-maxage=900");
    response.headers.set("X-Total-Count", String(page.total));
    if (page.links.next) response.headers.set("Link", `<${page.links.next}>; rel="next"`);
    return response;
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return NextResponse.json({ error: error.message }, { status: 400, headers });
  }
}
