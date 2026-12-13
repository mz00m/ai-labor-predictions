import { getAllOccupationSlugs, getScorecard, getScorecardSlugs } from "../src/lib/assessment/scorecard";
import { OCCUPATION_TOOLS } from "../src/data/tools/occupational";

const allSlugs = new Set(getAllOccupationSlugs());

// A slug typo in `occupationSlugs` fails silently — the tool is simply never
// offered to anyone. Catch it here rather than on the live page.
const badSlugs = OCCUPATION_TOOLS.flatMap((t) =>
  (t.occupationSlugs ?? [])
    .filter((s) => !allSlugs.has(s))
    .map((s) => `${t.id} -> ${s}`)
);
if (badSlugs.length) {
  console.log("UNKNOWN OCCUPATION SLUGS");
  badSlugs.forEach((b) => console.log(`  ${b}`));
} else {
  console.log("occupationSlugs: all resolve");
}

const byCategory = new Map<string, { slug: string; tools: string[] }[]>();
const ratedSlugs = getScorecardSlugs();
let coveredCount = 0;
let specificCount = 0;

for (const slug of ratedSlugs) {
  const sc = getScorecard(slug);
  if (!sc) throw new Error(`No scorecard for rated occupation ${slug}`);
  if (sc.tools.length) coveredCount++;
  if (sc.tools.some(tool => tool.match === "occupation")) specificCount++;
  const list = byCategory.get(sc.category) ?? [];
  list.push({ slug, tools: sc.tools.map((t) => t.name) });
  byCategory.set(sc.category, list);
}

console.log(
  `\ncoverage: ${coveredCount}/${ratedSlugs.length} scorecards have at least one tool (${specificCount} specific, ${coveredCount - specificCount} group only). ${allSlugs.size - ratedSlugs.length} profiles have no scorecard.\n`
);

for (const [category, occs] of Array.from(byCategory.entries()).sort()) {
  const covered = occs.filter((o) => o.tools.length > 0).length;
  console.log(`${category}  ${covered}/${occs.length} covered`);
  if (covered === 0) continue;
  for (const o of occs.filter((x) => x.tools.length > 0)) {
    console.log(`  ${o.slug}: ${o.tools.join(", ")}`);
  }
}
