import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import FeaturedReads from "./FeaturedReads";
import { curatedPicks, currentFeaturedWeek } from "@/lib/weekly-editorial";

describe("compact homepage top reads", () => {
  it("links all five picks in editorial order without rendering the long summaries", () => {
    const picks = curatedPicks(currentFeaturedWeek);
    const html = renderToStaticMarkup(<FeaturedReads />);
    expect(picks).toHaveLength(5);
    expect(html).toContain('aria-labelledby="research-brief"');
    expect(html).toContain('href="/learn/reading-list#weekly-top-reads"');
    let offset = -1;
    for (const pick of picks) {
      const next = html.indexOf(`href="${pick.url}"`);
      expect(next).toBeGreaterThan(offset);
      expect(html).not.toContain(pick.summary);
      offset = next;
    }
    expect(html.match(/<li>/g)).toHaveLength(5);
  });
});
