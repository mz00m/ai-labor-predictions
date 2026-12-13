import { describe, expect, it } from "vitest";
import { pageMetadata, sharePages } from "./share-pages";

describe("public link previews", () => {
  it("gives every main page its own card, with matching text and alt on both networks", () => {
    const urls = new Set<string>();
    for (const path of Object.keys(sharePages) as (keyof typeof sharePages)[]) {
      const { title, description, section } = sharePages[path];
      const { openGraph, twitter } = pageMetadata(path);
      const url = path === "/" ? "/share/home" : "/share" + path;
      const images = [{ url, width: 1200, height: 630, type: "image/png", alt: [section, title].filter(Boolean).join(" · ") }];
      expect(openGraph).toMatchObject({ title, description, url: path, siteName: "jobsdata.ai", images });
      expect(twitter).toMatchObject({ title, description, card: "summary_large_image", images });
      expect(urls.has(url)).toBe(false);
      urls.add(url);
    }
  });

  it("keeps the forecast publication date on the article", () => {
    expect(pageMetadata("/work-in-2046").openGraph).toMatchObject({
      type: "article", section: "Work in 2046", publishedTime: "2026-12-12",
    });
  });
});
