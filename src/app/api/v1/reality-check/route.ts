import { realityCheck } from "@/lib/reality-check";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Cache-Control": "public, max-age=300, s-maxage=900",
};

export function GET() {
  return Response.json(realityCheck, { headers });
}
export function OPTIONS() {
  return new Response(null, { status: 204, headers });
}
