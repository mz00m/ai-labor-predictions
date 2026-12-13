import { sharePages } from "@/lib/share-pages";
import { shareDetail } from "@/lib/share-details";
import { shareCard } from "@/lib/social/card";

export const runtime = "nodejs";
export const revalidate = 3600;

// Pre-render the main sections. Individual jobs and charts render on first share.
export function generateStaticParams() {
  return Object.keys(sharePages).map(path => ({ path: path === "/" ? ["home"] : path.slice(1).split("/") }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const segments = (await params).path;
  const path = segments.length === 1 && segments[0] === "home" ? "/" : "/" + segments.join("/");
  const page = Object.hasOwn(sharePages, path)
    ? sharePages[path as keyof typeof sharePages]
    : shareDetail(path);
  if (!page) return new Response(null, { status: 404 });
  return shareCard(page);
}
