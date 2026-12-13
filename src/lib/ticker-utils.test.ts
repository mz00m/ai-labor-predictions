import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/ticker/route";
import { isAiLaborHeadline, isWithinDays, parseGoogleNewsRss } from "./ticker-utils";

const now = Date.parse("2026-12-13T12:00:00Z");

function item({
  title = "AI &amp; new jobs",
  link = "https://news.example.org/article?id=12&amp;lang=en",
  source = "City Herald",
  date = "Sun, 13 Dec 2026 06:00:00 -0500",
} = {}) {
  return `<item lang="en">
    <title><![CDATA[${title} - ${source}]]></title>
    <link>${link}</link>
    ${date && `<pubDate>${date}</pubDate>`}
    ${source && `<source url="https://news.example.org/">${source}</source>`}
  </item>`;
}

describe("ticker sourcing", () => {
  it("skips individual undated, invalid and future stories without losing the feed", () => {
    const bad = ["", "not a date", "2026", "2026-11-31", "30 Feb 2026 10:30:00 GMT", "2026-12-13T12:00:01Z"];
    const xml = bad.map(date => item({ date })).join("") + item();
    expect(parseGoogleNewsRss(xml, now)).toEqual([{
      title: "AI & new jobs",
      source: "City Herald",
      link: "https://news.example.org/article?id=12&lang=en",
      pubDate: "2026-12-13T11:00:00.000Z",
    }]);
  });

  it("requires an attributed source and a usable HTTP(S) link in the same item", () => {
    const sources = ["", "  ", "Unknown", "N/A", "News", "Google News"];
    const links = ["", "/article", "https:missing.example", "https://bad site.org", "https://one..org",
      "https://user:password@example.org", "javascript:void(0)", "data:text/plain,story"];
    const xml = sources.map(source => item({ source })).join("") + "<source>Channel</source>"
      + links.map(link => item({ link })).join("");
    expect(parseGoogleNewsRss(xml, now)).toEqual([]);
  });

  it("checks both ends of the rolling seven-day window", () => {
    expect(isWithinDays("2026-12-06T12:00:00Z", 7, now)).toBe(false);
    expect(isWithinDays("2026-12-06T12:00:01Z", 7, now)).toBe(true);
    expect(isWithinDays("2026-12-13T12:00:00Z", 7, now)).toBe(true);
    expect(isWithinDays("2026-12-13T12:00:01Z", 7, now)).toBe(false);
    expect(isWithinDays("invalid", 7, now)).toBe(false);
  });

  it("requires an AI term and a work signal in the headline itself", () => {
    for (const title of ["A.I. and the future of work", "How ChatGPT affects hiring",
      "GenAI and entry-level roles", "Artificial intelligence and labour markets",
      "AI-powered tools reshape the workplace", "OpenAI lays off 300"]) {
      expect(isAiLaborHeadline(title), title).toBe(true);
    }
    for (const title of ["Rail jobs rebound", "Claims rise as layoffs spread", "How does AI work?",
      "Traffic networks powered by AI", "An AI smartphone launches", "Jobs report due"]) {
      expect(isAiLaborHeadline(title), title).toBe(false);
    }
  });
});

describe("ticker API", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("uses fresh attributed copies across feeds, newest first, even if another feed fails", async () => {
    vi.spyOn(Date, "now").mockReturnValue(now);
    const first = item({ date: "2026-11-29" }) + item({ title: "New AI chip", source: "Jobs Daily" })
      + item({ title: "AI hiring", link: "https://news.example.org/hiring", date: "Sat, 12 Dec 2026 12:00:00 GMT" });
    const second = item() + item({ title: "AI hiring!", link: "https://news.example.org/update", date: "2026-12-13T12:00:00Z" })
      + item({ title: "AI and wages", date: "2026-12-10" });
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(new Response(first))
      .mockResolvedValueOnce(new Response(second))
      .mockRejectedValueOnce(new Error("feed unavailable"))
      .mockResolvedValueOnce(new Response(null, { status: 503 })));

    const result = await (await GET()).json();
    expect(result.count).toBe(2);
    expect(result.headlines[0]).toMatchObject({ title: "AI hiring!", link: "https://news.example.org/update" });
    expect(result.headlines[1]).toMatchObject({ title: "AI & new jobs", sentiment: "advancement", source: "City Herald" });
    expect(result.fetchedAt).toBe("2026-12-13T12:00:00.000Z");
  });
});
