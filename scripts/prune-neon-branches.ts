#!/usr/bin/env tsx
/** Inspect stale Neon preview candidates. This CLI has no deletion capability. */
import { appendFileSync } from "node:fs";
import { branchCapacity, persistentPreview, previewReview, sharedPreviewRef, type PreviewBranch } from "./neon-preview-candidates";

function need(key: string) {
  const value = process.env[key];
  if (!value) throw new Error(`missing required env var: ${key}`);
  return value;
}

async function inventory(project: string): Promise<PreviewBranch[]> {
  // Only GET. Fail closed if a response advertises more branches.
  const response = await fetch(`https://console.neon.tech/api/v2/projects/${encodeURIComponent(project)}/branches?limit=100`, {
    headers: { Authorization: `Bearer ${need("NEON_API_KEY")}`, Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Neon branch inventory returned ${response.status}`);
  const data = await response.json() as { branches?: PreviewBranch[]; pagination?: { cursor?: string } };
  if (!Array.isArray(data.branches) || data.pagination?.cursor ||
      /rel="next"/.test(response.headers.get("link") ?? "")) {
    throw new Error("Neon branch inventory is incomplete; withholding candidates.");
  }
  return data.branches;
}

async function openPRs(): Promise<Set<string>> {
  const token = need("GH_TOKEN");
  const repo = need("GH_REPO");
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error("Invalid repository slug");
  const refs = new Set<string>();
  for (let page = 1; page <= 20; page++) {
    const response = await fetch(`https://api.github.com/repos/${repo}/pulls?state=open&per_page=100&page=${page}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
    });
    if (!response.ok) throw new Error(`GitHub open PR inventory returned ${response.status}`);
    const prs = await response.json() as Array<{ head: { ref: string } }>;
    if (!Array.isArray(prs)) throw new Error("GitHub PR inventory is incomplete.");
    for (const pr of prs) refs.add(pr.head.ref);
    if (prs.length < 100) return refs;
  }
  throw new Error("GitHub PR inventory exceeded page limit; withholding candidates.");
}

async function main() {
  const [mode, ref] = process.argv.slice(2);
  if ((mode !== "--on-pr" || !ref) && mode !== "--orphans") {
    throw new Error("usage: prune-neon-branches.ts (--on-pr <slug> | --orphans)");
  }
  if (mode === "--on-pr" && ref === sharedPreviewRef) {
    console.log(`KEEP: ${persistentPreview} (shared persistent preview)`);
    return;
  }
  const [branches, refs] = await Promise.all([inventory(need("NEON_PROJECT_ID")), openPRs()]);
  const rawLimit = process.env.NEON_PREVIEW_BRANCH_LIMIT ?? "10";
  const capacity = branchCapacity(branches.length, Number(rawLimit));
  const summary = `Neon branch capacity: ${capacity.count}/${capacity.limit} used, ${capacity.available} available (${capacity.severity}). Includes archived branches. No changes made.`;
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + "\n");
  if (capacity.severity !== "healthy") {
    console.log(`::warning title=Neon preview capacity::${summary}`);
  }
  for (const branch of previewReview(branches, refs, Date.now(), mode === "--on-pr" ? ref : undefined)) {
    console.log(`${branch.why === "review required" ? "REVIEW" : "KEEP"}: ${branch.name} (${branch.id}) — ${branch.why}`);
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
