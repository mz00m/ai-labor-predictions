const repository = "mz00m/ai-labor-predictions";
export const historyUrl = `https://github.com/${repository}/commits/main/`;

// Last verified full history, including merges: git rev-list --count 3dc6d983
// A shallow deployment checkout must never be treated as the full history.
const verified = { commitCount: 1888, updatedAt: "2026-12-13T17:04:16Z" };

export async function projectUpdates() {
  try {
    // One result per page makes the last page number the count on main.
    const response = await fetch(
      `https://api.github.com/repos/${repository}/commits?sha=main&per_page=1`,
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return verified;

    const last = response.headers.get("link")?.match(/<([^>]+)>;\s*rel="last"/)?.[1];
    if (!last) return verified;
    const commitCount = Number(new URL(last).searchParams.get("page"));
    const updatedAt = (await response.json())?.[0]?.commit?.committer?.date;
    if (!Number.isSafeInteger(commitCount) || commitCount < verified.commitCount ||
        typeof updatedAt !== "string" || !Number.isFinite(Date.parse(updatedAt))) return verified;

    return { commitCount, updatedAt };
  } catch {
    return verified;
  }
}
