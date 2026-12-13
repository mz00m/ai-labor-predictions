import { afterEach, describe, expect, it, vi } from "vitest";
import { projectUpdates } from "./project-updates";
import { costThrough, projectCosts, totalCents } from "./project-costs";

const updatedAt = "2026-12-13T20:30:00Z";
const commit = [{ commit: { committer: { date: updatedAt } } }];

function response(last?: string) {
  return Response.json(commit, { headers: last ? {
    link: '<https://api.github.com/repositories/1164346413/commits?sha=main&per_page=1&page=2>; rel="next", ' +
      `<https://api.github.com/repositories/1164346413/commits?sha=main&per_page=1&page=${last}>; rel="last"`,
  } : {} });
}

afterEach(() => vi.unstubAllGlobals());

describe("About page totals", () => {
  it("counts the full main history and pairs it with the latest commit time", async () => {
    const request = vi.fn().mockResolvedValue(response("2036"));
    vi.stubGlobal("fetch", request);
    expect(await projectUpdates()).toEqual({ commitCount: 2036, updatedAt });
    expect(request).toHaveBeenCalledWith(expect.stringContaining("commits?sha=main&per_page=1"),
      expect.objectContaining({ next: { revalidate: 300 } }));
  });

  it("keeps a dated full count if GitHub is unavailable, stale or missing pagination", async () => {
    const request = vi.fn().mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(new Response(null, { status: 403 }))
      .mockResolvedValueOnce(response())
      .mockResolvedValueOnce(response("1882"))
      .mockResolvedValueOnce(response("1900x"));
    vi.stubGlobal("fetch", request);
    for (let i = 0; i < 5; i++) {
      expect(await projectUpdates()).toEqual({ commitCount: 1888, updatedAt: "2026-12-13T17:04:16Z" });
    }
  });

  it("counts only the project share of Claude plans and credits, plus one estimated ChatGPT month", () => {
    expect(costThrough).toBe("2026-10-31");
    expect(projectCosts.filter(row => row.estimated)).toEqual([
      { name: "Claude subscriptions", cents: 86327, estimated: true },
      { name: "Anthropic credits and extra usage", cents: 36380, estimated: true },
      { name: "ChatGPT Plus", cents: 2000, estimated: true },
    ]);
    expect(projectCosts.filter(row => !row.estimated).reduce((n, row) => n + row.cents, 0)).toBe(71135);
    expect(totalCents).toBe(195842);
  });
});
