import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET, HEAD, OPTIONS } from "@/app/api/v1/research/changes/route";
import { buildChanges, changesPage } from "./research-changes";

const source = {
  id: "record", publisher: "A publisher", title: "A study", verified: true, evidenceTier: 1,
  datePublished: "2025-04", dateAdded: "2026-02-10", url: "https://example.org",
  usedIn: ["jobs", "missing", "jobs"], excerpt: "unpublished text",
};
const revision = {
  revisedOn: "2026-02-20", priorCatalogDate: "2025-03", recordedOn: "2026-03-10",
  priorCatalogExcerpt: "unpublished text",
};
const feed = buildChanges([
  source, { ...source, id: "other", dateAdded: undefined, usedIn: [], url: "file:///x" },
  { ...source, id: "unverified", verified: false },
  { ...source, id: "synthetic", synthetic: true },
  { ...source, id: "removed", _action: "REMOVE" },
], new Set(["jobs"]), {
  record: [revision, { revisedOn: "2026-03-20" }], other: [revision],
  unverified: [revision], removed: [revision], synthetic: [revision],
});
const page = (s: string) => changesPage(feed, new URLSearchParams(s));
const request = (s: string) => new NextRequest("https://example.org/api/v1/research/changes?" + s);

describe("public research changes", () => {
  it("keeps original publication, publisher revision and catalog dates distinct", () => {
    const result = page("since=2026-03-10&until=2026-03-10&slug=jobs");
    expect(result.total).toBe(1);
    expect(result.changes[0]).toMatchObject({
      kind: "revised", recordedOn: "2026-03-10", revisedOn: "2026-02-20",
      published: "2025-04", priorCatalogDate: "2025-03", linkedCharts: [{ slug: "jobs" }],
    });
    expect(page("until=2026-02-20").changes.map(c => c.kind)).toEqual(["added"]);
    expect(page("kind=revised&until=2026-02-20").total).toBe(0);
    expect(page("kind=added&slug=missing").total).toBe(0);
  });

  it("excludes private fields, hidden records and events with no recording day", () => {
    expect(feed.coverage).toEqual({ publicSources: 2, sourcesWithoutAddedDate: 1, revisionsWithoutRecordedDate: 1 });
    expect(feed.changes.map(c => c.id)).toEqual(["other", "record", "record"]);
    expect(feed.changes[0].sourceUrl).toBeNull();
    expect(JSON.stringify(feed)).not.toContain("unpublished text");
  });

  it("paginates ties and retains filters in canonical links", () => {
    const first = page("since=2026-03-10&limit=1&kind=revised");
    const next = new URL(first.links.next!);
    expect(next.origin).toBe("https://jobsdata.ai");
    const last = changesPage(feed, next.searchParams);
    expect([first.total, first.count, first.nextOffset, last.total, last.nextOffset]).toEqual([2, 1, 1, 2, null]);
    expect(last.changes[0].id).toBe("record");
    expect(page("offset=50").links.next).toBeNull();
  });

  it.each(["since=2026-02-29", "until=2026", "until=2026-01-01&since=2026-01-02", "offset=-1",
    "kind=unknown", "slug=..", "limit=0", "limit=1001", "since=2026-01-01&since=2026-01-02", "from=2026-01-01"])(
    "rejects invalid query %s", async query => {
      const result = await GET(request(query));
      expect(result.status).toBe(400);
      expect(result.headers.get("Access-Control-Allow-Origin")).toBe("*");
    });

  it("returns public addition and revision receipts on their actual JobsData days", async () => {
    const response = await GET(request("since=2026-12-25&until=2026-12-25"));
    const { changes } = await response.json();
    expect(changes).toContainEqual(expect.objectContaining({
      id: "glasner-goldschlag-garcia-young-workers-2026-12", published: "2026-12-24",
      recordedOn: "2026-12-25", kind: "added",
    }));
    expect(changes).toContainEqual(expect.objectContaining({
      id: "bick-blandin-deming-task-level-genai-2026", revisedOn: "2026-12-07",
      recordedOn: "2026-12-25", kind: "revised",
    }));
  });

  it("includes both Q3 platform reports on their catalog date and preserves the release dates", async () => {
    const day = "2026-12-26";
    const response = await GET(request(`since=${day}&until=${day}&slug=freelancer-rate-impact`));
    const { changes } = await response.json();
    for (const [id, published] of [
      ["fiverr-q3-2026-earnings", "2026-10-29"],
      ["upwork-q3-2026-earnings", "2026-11-02"],
    ]) {
      expect(changes).toContainEqual(expect.objectContaining({ id, published, recordedOn: day, kind: "added" }));
    }
  });

  it("records December 27 additions without substituting discovery day for release vintage", async () => {
    const day = "2026-12-27";
    const response = await GET(request(`since=${day}&until=${day}`));
    const { changes } = await response.json();
    for (const [id, published] of [
      ["imas-koh-legg-organizing-intelligence-2026", "2026-10-31"],
      ["morse-nain-physical-ai-2026", "2026-12"],
      ["ons-bics-ai-employment-oct2026", "2026-10-08"],
      ["statcan-planned-ai-use-q3-2026", "2026-10-01"],
      ["levanon-bgi-university-ai-operations-postings-2026", "2026-12-11"],
      ["falck-fuest-guo-ai-labor-market-2026", "2026-11-09"],
    ]) {
      expect(changes).toContainEqual(expect.objectContaining({ id, published, recordedOn: day, kind: "added" }));
    }
  });

  it("supports bodyless HEAD requests, CORS and next links for agents", async () => {
    const query = "kind=revised&limit=1";
    const head = await HEAD(request(query));
    const body = await (await GET(request(query))).json();
    expect(head.headers.get("X-Total-Count")).toBe(String(body.total));
    expect(head.headers.get("Link")).toBe(`<${body.links.next}>; rel="next"`);
    expect(head.body).toBeNull();
    expect((await OPTIONS()).status).toBe(204);
  });
});
