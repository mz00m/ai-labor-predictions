#!/usr/bin/env npx tsx
/**
 * Rebuild OOH profiles with employment-weighted O*NET 31.0 work activities.
 * See scripts/onet/README.md for source files and reproduction instructions.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import profiles from "../src/data/karpathy-jobs.json";
import crosswalk from "../src/data/bls-occupation-crosswalk.json";
import { matchActivities, type MatrixLine, type OnetOccupation } from "./onet/occupation-match";
import { WORK_ACTIVITY_TO_CATEGORY } from "./onet/work-activity-mapping";

const hashes = {
  "Occupation Data": "63e6029d3d30ff5c7cf39b5304a733b77a409e01c65ae7095fe92f6d18d74a66",
  "Work Activities": "7e308154c3d138b19f4b74956c6f5f20037abc2d441355ae13e1f6070a12ff7f",
  "Task Statements": "aee1788c7ce2ebf19c1700bc4a1d7aa69a59965736d56a521945256df3f68d08",
};

function* readOnet(file: keyof typeof hashes): Generator<Record<string, string>> {
  const bytes = readFileSync(join("db", "onet", file + ".txt"));
  if (createHash("sha256").update(bytes).digest("hex") !== hashes[file]) {
    throw new Error(`Unexpected ${file} file. Check the original O*NET 31.0 download.`);
  }
  const [header, ...rows] = bytes.toString("utf8").split(/\r?\n/);
  const columns = header.split("\t");
  for (const row of rows) {
    if (!row) continue;
    const values = row.split("\t");
    yield Object.fromEntries(columns.map((column, i) => [column, values[i]]));
  }
}

const byCode = new Map<string, OnetOccupation>();
for (const row of readOnet("Occupation Data")) {
  byCode.set(row["O*NET-SOC Code"], { title: row.Title, tasks: [], ratings: new Map() });
}
for (const row of readOnet("Task Statements")) {
  if (row["Task Type"] === "Core") byCode.get(row["O*NET-SOC Code"])!.tasks.push(row.Task);
}
for (const row of readOnet("Work Activities")) {
  if (row["Scale ID"] !== "IM" || row["Recommend Suppress"] === "Y") continue;
  const record = byCode.get(row["O*NET-SOC Code"])!;
  const element = row["Element ID"];
  if (!WORK_ACTIVITY_TO_CATEGORY[element] || record.ratings.has(element)) {
    throw new Error(`Unrecognized or repeated activity ${element}`);
  }
  record.ratings.set(element, { name: row["Element Name"], importance: Number(row["Data Value"]) });
}

const bySlug = new Map<string, MatrixLine[]>();
for (const [code, { slug, jobs, exposure }] of Object.entries(crosswalk.bySoc)) {
  const linked = bySlug.get(slug) ?? [];
  linked.push({ code, jobs, exposure });
  bySlug.set(slug, linked);
}

const occupations = profiles.map(job => {
  const lines = bySlug.get(job.slug) ?? [];
  const employment = lines.reduce((sum, line) => sum + line.jobs, 0);
  if (Math.abs(employment - (job.jobs ?? 0)) > 200) {
    throw new Error(`Review BLS employment for ${job.slug}`);
  }
  const { onetCode, onetTitle, blsCodes, onetCodes, onetCoverage, ...activities } =
    matchActivities(lines, byCode);
  if (process.argv.includes("--verbose")) {
    console.log(job.slug, blsCodes.join(", "), "→", onetCodes.join(", ") || "unrated", onetCoverage);
  }
  return {
    slug: job.slug,
    title: job.title,
    onetCode, onetTitle, blsCodes, onetCodes, onetCoverage,
    category: job.category,
    pay: job.pay,
    jobs: job.jobs,
    education: job.education,
    exposure: job.exposure,
    exposure_rationale: job.exposure_rationale,
    blsUrl: job.url,
    ...activities,
  };
});

const missing = occupations.filter(job => !job.workActivities.length);
const output = {
  generatedAt: new Date().toISOString(),
  onetVersion: "31.0",
  onetSource: "https://www.onetcenter.org/dl_files/database/db_31_0_text.zip",
  blsYear: crosswalk.year,
  blsSource: crosswalk.source,
  totalOccupations: occupations.length,
  matchedOccupations: occupations.length - missing.length,
  unmatchedOccupations: missing.length,
  occupations,
};
console.log("Profiles with ratings:", output.matchedOccupations);
console.log("Insufficient coverage:", missing.map(job => job.slug).join(", "));
const target = "src/data/enriched-occupations.json";
if (process.argv.includes("--check")) {
  const published = JSON.parse(readFileSync(target, "utf8"));
  if (JSON.stringify({ ...output, generatedAt: published.generatedAt }) !== JSON.stringify(published)) {
    throw new Error("Published occupations differ from the reviewed O*NET inputs");
  }
  console.log("All published occupation data match the source build.");
} else if (!process.argv.includes("--dry-run")) {
  writeFileSync(target, JSON.stringify(output, null, 2));
}
