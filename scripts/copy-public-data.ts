/**
 * copy-public-data.ts
 *
 * Copies large, lazy-loaded JSON data from src/data/regional/ to public/data/
 * so the browser can fetch them on demand. The RegionalExplorer on /map only
 * pulls these when the user enters a view that needs them (county-level
 * polygons or detailed occupation distributions).
 *
 * Runs before both local development and production builds.
 */

import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const SRC_DIR = path.join(ROOT, "src", "data", "regional");
const PUBLIC_DIR = path.join(ROOT, "public", "data");

const COUNTY_FILE = "county-occupation-employment.json";
const FILES = [
  "us-counties-svg-paths.json",
  "msa-occupation-employment.json",
  COUNTY_FILE,
];

// Keep the national download, but let the map fetch just the selected state.
async function writeCountyFiles() {
  type County = { fips: string; stateFips: string; name: string; totalEmployment: number; employmentMoe: number; weightedNetRisk100: number; occupationGroups: unknown[] };
  const { counties }: { counties: County[] } = JSON.parse(
    await fs.readFile(path.join(SRC_DIR, COUNTY_FILE), "utf8"),
  );
  const byState = new Map<string, County[]>();
  for (const row of counties) {
    const state = row.stateFips;
    if (!/^\d{2}$/.test(state) || !row.fips.startsWith(state)) {
      throw new Error(`Invalid state FIPS for county ${row.fips}`);
    }
    const group = byState.get(state) ?? [];
    // The chart uses broad Census groups. Detailed title estimates from
    // other regions can exceed a local group total and must stay off the map.
    const { fips, stateFips, name, totalEmployment, employmentMoe, weightedNetRisk100, occupationGroups } = row;
    group.push({ fips, stateFips, name, totalEmployment, employmentMoe, weightedNetRisk100, occupationGroups });
    byState.set(state, group);
  }

  const directory = path.join(PUBLIC_DIR, "county-jobs");
  await fs.mkdir(directory, { recursive: true });
  for (const [state, rows] of byState) {
    await fs.writeFile(path.join(directory, `${state}.json`), JSON.stringify({ counties: rows }));
  }
  console.log(`[copy-public-data] wrote ${counties.length} counties in ${byState.size} state files`);
}

async function main() {
  await fs.mkdir(PUBLIC_DIR, { recursive: true });

  for (const file of FILES) {
    const src = path.join(SRC_DIR, file);
    const dst = path.join(PUBLIC_DIR, file);

    try {
      const stat = await fs.stat(src);
      // Skip if dst exists and is the same size + same mtime or newer.
      let copy = true;
      try {
        const dstStat = await fs.stat(dst);
        if (dstStat.size === stat.size && dstStat.mtimeMs >= stat.mtimeMs) {
          copy = false;
        }
      } catch {
        // not present, copy
      }
      if (copy) {
        await fs.copyFile(src, dst);
        console.log(
          `[copy-public-data] copied ${file} (${(stat.size / 1024).toFixed(0)} KB)`,
        );
      } else {
        console.log(`[copy-public-data] up-to-date: ${file}`);
      }
    } catch (err) {
      console.error(`[copy-public-data] missing source: ${src}`);
      throw err;
    }
  }
  await writeCountyFiles();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
