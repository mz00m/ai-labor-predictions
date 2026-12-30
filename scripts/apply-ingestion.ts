/**
 * Phase 3b: Apply Ingestion
 *
 * Reads an approved staging file and writes extracted stats to prediction
 * JSON files and confirmed-sources.json.
 *
 * Usage:
 *   npx tsx scripts/apply-ingestion.ts <staging-file>
 *   npx tsx scripts/apply-ingestion.ts <staging-file> --approve-all
 */

import fs from "fs";
import path from "path";
import { loadEnv } from "./lib/load-env";

loadEnv();
import { toDateString } from "./lib/date-utils";
import { fetchSource } from "./lib/ingest/fetcher";
import { reviewedFacets, isValidResearchFacets } from "../src/lib/research-facets";
import {
  extractSourceContent,
  writeSourceContentEntry,
  hasSourceContent,
} from "./lib/ingest/content-extractor";

// ─── Weighted Average (mirrors src/lib/prediction-stats.ts) ───────────

const TIER_WEIGHT: Record<number, number> = { 1: 4, 2: 2, 3: 1, 4: 0.5 };

function recomputeCurrentValue(prediction: any): number {
  const points = (prediction.history ?? [])
    .filter((d: any) => [1, 2, 3, 4].includes(d.evidenceTier))
    .sort(
      (a: any, b: any) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
    );

  if (points.length === 0) return prediction.currentValue ?? 0;

  // "latest" aggregation: just use the most recent data point
  if (prediction.aggregationMethod === "latest") {
    return Math.round(points[points.length - 1].value * 10) / 10;
  }

  const timestamps = points.map((p: any) => new Date(p.date).getTime());
  const minMs = timestamps[0];
  const maxMs = timestamps[timestamps.length - 1];

  let weightedSum = 0;
  let totalWeight = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    // Recency: linear 1.0 (oldest) → 1.5 (newest)
    const recency =
      maxMs === minMs ? 1 : 1 + ((timestamps[i] - minMs) / (maxMs - minMs)) * 0.5;
    // Sample size: log-scaled 1.0 (n≤100) → 2.0 (n≥100K)
    let sampleW = 1;
    if (p.sampleSize && p.sampleSize > 0) {
      const logN = Math.log10(Math.max(p.sampleSize, 100));
      sampleW = Math.min(1 + (logN - 2) / 3, 2);
    }
    // Proxy discount: indirect measurements get 0.5×
    const proxyW = p.isProxy ? 0.5 : 1;

    const w = TIER_WEIGHT[p.evidenceTier] * recency * sampleW * proxyW;
    weightedSum += p.value * w;
    totalWeight += w;
  }

  return Math.round((weightedSum / totalWeight) * 10) / 10;
}

// ─── Main ─────────────────────────────────────────────────────────────

async function applyIngestion(
  stagingPath: string,
  mode: "all" | "interactive"
): Promise<void> {
  const staging = JSON.parse(fs.readFileSync(stagingPath, "utf-8"));
  const predictionsDir = "src/data/predictions";
  const confirmedSourcesPath = "src/data/confirmed-sources.json";
  const lastUpdatedPath = "src/data/last-updated.json";

  const confirmedSources = JSON.parse(
    fs.readFileSync(confirmedSourcesPath, "utf-8")
  );
  // Require evidence-backed catalog classification before modifying any files.
  const missingFacets = staging.candidates
    .filter((candidate: any) => candidate.extractedStats?.length && !confirmedSources.sources?.[candidate.sourceId])
    .filter((candidate: any) => !Object.prototype.hasOwnProperty.call(reviewedFacets, candidate.sourceId) ||
      !isValidResearchFacets(reviewedFacets[candidate.sourceId]))
    .map((candidate: any) => candidate.sourceId);
  if (missingFacets.length) {
    throw new Error("Classify new research in src/lib/research-facets.ts before ingestion: " + missingFacets.join(", "));
  }
  const today = toDateString();
  let statsAdded = 0;
  let statsSkipped = 0;
  const modifiedFiles = new Set<string>();

  // Map graph slugs to their file paths (slug -> category/filename)
  const graphFileMap = buildGraphFileMap(predictionsDir);

  for (const candidate of staging.candidates) {
    const { highlight, sourceId, evidenceTier, extractedStats } = candidate;
    const candidateSlugs = new Set<string>();

    if (!extractedStats || extractedStats.length === 0) continue;

    for (const stat of extractedStats) {
      const filePath = graphFileMap.get(stat.graphSlug);

      if (!filePath) {
        console.warn(
          `  ! No prediction file found for slug "${stat.graphSlug}" — skipping`
        );
        statsSkipped++;
        continue;
      }

      let predictionFile: any;
      try {
        predictionFile = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      } catch {
        console.warn(`  ! Could not read ${filePath} — skipping stat`);
        statsSkipped++;
        continue;
      }

      // Check for duplicate sources
      const sourceAlreadyExists = predictionFile.sources?.some(
        (s: any) => s.id === sourceId || s.url === highlight.source
      );

      if (!sourceAlreadyExists) {
        predictionFile.sources = predictionFile.sources ?? [];
        predictionFile.sources.push({
          id: sourceId,
          title: highlight.title,
          url: highlight.source,
          publisher: new URL(highlight.source).hostname.replace("www.", ""),
          evidenceTier,
          datePublished:
            highlight.publishedAt ?? today,
          excerpt: stat.quote,
        });
      }

      const dateStr = highlight.publishedAt
        ? toDateString(new Date(highlight.publishedAt))
        : today;

      if (stat.type === "data_point" && stat.value != null) {
        predictionFile.history = predictionFile.history ?? [];
        predictionFile.history.push({
          date: dateStr,
          value: stat.value,
          ...(stat.confidenceLow != null ? { confidenceLow: stat.confidenceLow } : {}),
          ...(stat.confidenceHigh != null ? { confidenceHigh: stat.confidenceHigh } : {}),
          sourceIds: [sourceId],
          evidenceTier,
          dataType: stat.dataType ?? "observed",
          ...(stat.metricType ? { metricType: stat.metricType } : {}),
        });
        predictionFile.history.sort(
          (a: any, b: any) =>
            new Date(a.date).getTime() - new Date(b.date).getTime()
        );
      } else if (stat.type === "overlay") {
        predictionFile.overlays = predictionFile.overlays ?? [];
        predictionFile.overlays.push({
          date: dateStr,
          direction: stat.direction ?? "neutral",
          sourceIds: [sourceId],
          evidenceTier,
          label:
            stat.overlayLabel ??
            `${highlight.title.slice(0, 60)}`,
        });
        predictionFile.overlays.sort(
          (a: any, b: any) =>
            new Date(a.date).getTime() - new Date(b.date).getTime()
        );
      }

      // Recompute currentValue from history so it stays in sync
      if (predictionFile.history?.length > 0) {
        predictionFile.currentValue = recomputeCurrentValue(predictionFile);
      }

      // Validate and write
      try {
        JSON.stringify(predictionFile);
        fs.writeFileSync(filePath, JSON.stringify(predictionFile, null, 2));
        modifiedFiles.add(stat.graphSlug);
        candidateSlugs.add(stat.graphSlug);
        statsAdded++;
        console.log(
          `  + ${stat.graphSlug}: ${stat.type} ${stat.type === "data_point" ? `(${stat.value})` : `(${stat.direction})`}`
        );
      } catch {
        console.error(`  x JSON validation failed for ${filePath} — not writing`);
        statsSkipped++;
      }
    }

    // Update confirmed-sources.json
    if (!confirmedSources.sources?.[sourceId]) {
      confirmedSources.sources = confirmedSources.sources ?? {};
      confirmedSources.sources[sourceId] = {
        id: sourceId,
        title: highlight.title,
        url: highlight.source,
        publisher: new URL(highlight.source).hostname.replace("www.", ""),
        evidenceTier,
        datePublished:
          highlight.publishedAt ?? today,
        excerpt:
          extractedStats[0]?.quote ?? highlight.summary,
        usedIn: [...candidateSlugs],
        verified: true,
        synthetic: false,
      };
      confirmedSources.totalSources =
        (confirmedSources.totalSources ?? 0) + 1;
      confirmedSources.verifiedCount =
        (confirmedSources.verifiedCount ?? 0) + 1;
    }
  }

  // Update timestamps
  confirmedSources.lastUpdated = today;
  fs.writeFileSync(
    confirmedSourcesPath,
    JSON.stringify(confirmedSources, null, 2)
  );
  if (fs.existsSync(lastUpdatedPath)) {
    fs.writeFileSync(
      lastUpdatedPath,
      JSON.stringify({ lastUpdated: today }, null, 2)
    );
  }

  // Auto-populate chatbot content store for newly ingested sources
  for (const candidate of staging.candidates) {
    const { highlight, sourceId, evidenceTier } = candidate;
    if (hasSourceContent(sourceId)) continue;

    try {
      console.log(`  Extracting chatbot content for ${sourceId}...`);
      const fetched = await fetchSource(highlight.source);
      if (fetched.text.length >= 100) {
        const contentEntry = await extractSourceContent(sourceId, fetched.text, {
          title: highlight.title,
          publisher: new URL(highlight.source).hostname.replace("www.", ""),
          datePublished: highlight.publishedAt ?? today,
          evidenceTier,
          url: highlight.source,
          excerpt: candidate.extractedStats?.[0]?.quote,
        });
        writeSourceContentEntry(contentEntry);
        console.log(`  Stored: ${contentEntry.keyFindings.length} findings for chatbot`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`  Warning: Content extraction failed for ${sourceId}: ${msg}`);
    }
  }

  // Summary
  console.log(`\nIngestion complete`);
  console.log(`  Stats added:    ${statsAdded}`);
  console.log(`  Stats skipped:  ${statsSkipped}`);
  console.log(`  Files modified: ${[...modifiedFiles].join(", ")}`);
  console.log(`  Remember to commit and deploy.\n`);
}

/**
 * Scan the predictions directory and map graph slugs to file paths.
 * Prediction files are organized as: predictions/<category>/<file>.json
 * Each file has a "slug" field.
 */
function buildGraphFileMap(predictionsDir: string): Map<string, string> {
  const map = new Map<string, string>();

  if (!fs.existsSync(predictionsDir)) return map;

  const categories = fs.readdirSync(predictionsDir);
  for (const category of categories) {
    const categoryPath = path.join(predictionsDir, category);
    if (!fs.statSync(categoryPath).isDirectory()) continue;

    const files = fs
      .readdirSync(categoryPath)
      .filter((f) => f.endsWith(".json"));
    for (const file of files) {
      const filePath = path.join(categoryPath, file);
      try {
        const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        if (data.slug) {
          map.set(data.slug, filePath);
        }
      } catch {
        // skip malformed files
      }
    }
  }

  return map;
}

// ─── CLI ──────────────────────────────────────────────────────────────

const [, , stagingArg, flag] = process.argv;

if (!stagingArg || !fs.existsSync(stagingArg)) {
  console.error(
    "Usage: npx tsx scripts/apply-ingestion.ts <staging-file> [--approve-all]"
  );
  process.exit(1);
}

const mode = flag === "--approve-all" ? "all" : "interactive";
applyIngestion(stagingArg, mode).catch((err) => {
  console.error("Apply ingestion failed:", err);
  process.exit(1);
});
