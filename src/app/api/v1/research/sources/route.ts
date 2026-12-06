import { NextRequest, NextResponse } from "next/server";
import confirmedSources from "@/data/confirmed-sources.json";
import searchIndex from "@/data/search-index.json";
import { getAllPredictions } from "@/lib/data-loader";
import { catalogBibliography } from "@/lib/research-catalog-bibliography";
import {
  asCSV, asCSL, catalogPage, createCatalog, pageUrl, parseCatalogQuery, CATALOG_VERSION,
} from "@/lib/research-catalog";

export const dynamic = "force-dynamic";

const catalog = createCatalog(Object.values(confirmedSources.sources),
  new Set(getAllPredictions().map((p) => p.slug)), searchIndex, catalogBibliography);
const allowedHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Expose-Headers": "Link, X-Total-Count, X-Catalog-Version, X-Catalog-Updated, Content-Disposition",
};
const catalogHeaders = {
  ...allowedHeaders,
  "X-Catalog-Version": CATALOG_VERSION,
  "X-Catalog-Updated": confirmedSources.lastUpdated,
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: catalogHeaders });
}

export async function HEAD(request: NextRequest) {
  const response = await GET(request);
  return new NextResponse(null, { status: response.status, headers: response.headers });
}

export async function GET(request: NextRequest) {
  let query: ReturnType<typeof parseCatalogQuery>;
  try {
    query = parseCatalogQuery(request.nextUrl.searchParams);
  } catch (error) {
    return NextResponse.json({ error: error instanceof RangeError ? error.message : "Invalid catalog query." }, {
      status: 400,
      headers: catalogHeaders,
    });
  }

  const { items, total, nextOffset } = catalogPage(catalog, query);
  if (query.id && total === 0) {
    return NextResponse.json({ error: "No public catalog entry matches that ID and filters." }, {
      status: 404,
      headers: catalogHeaders,
    });
  }

  const next = nextOffset === null ? null : pageUrl(query, nextOffset);
  const headers = new Headers({
    ...catalogHeaders,
    "Cache-Control": "public, max-age=300, s-maxage=900, stale-while-revalidate=3600",
    "X-Total-Count": String(total),
  });
  if (next) headers.set("Link", `<${next}>; rel="next"`);

  if (query.format === "csv") {
    headers.set("Content-Type", "text/csv; charset=utf-8");
    headers.set("Content-Disposition", 'attachment; filename="jobsdata-research-sources.csv"');
    return new NextResponse(asCSV(items), { headers });
  }
  if (query.format === "csl-json") {
    headers.set("Content-Disposition", 'attachment; filename="jobsdata-research-citations.json"');
    return NextResponse.json(items.map(asCSL), { headers });
  }

  return NextResponse.json({
    version: CATALOG_VERSION,
    catalogUpdated: confirmedSources.lastUpdated,
    total,
    count: items.length,
    limit: query.limit,
    offset: query.offset,
    nextOffset,
    sources: items,
    links: {
      self: pageUrl(query, query.offset),
      next,
      docs: "https://jobsdata.ai/api/v1",
      library: "https://jobsdata.ai/research",
    },
  }, { headers });
}
