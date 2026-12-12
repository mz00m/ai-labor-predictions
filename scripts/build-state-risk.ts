/**
 * Build per-state aggregate risk scores by joining the precomputed
 * occupation-risk dataset with BLS OEWS state-level employment counts.
 *
 * Output: src/data/risk/state-risk.json
 *
 * Per-state risk = employment-weighted average of occupation netRisk100
 * across all matched occupations in that state.
 *
 * Run: npm run build:state-risk
 */
import { promises as fs } from "fs";
import path from "path";

type Archetype = "automation-risk" | "reorganize" | "grow" | "less-change";

interface OccRisk {
  slug: string;
  title: string;
  category: string;
  netRisk100: number;
  netRisk: number;
  pctHighRiskTime: number;
  pctMediumRiskTime: number;
  pctLowRiskTime: number;
  archetype?: Archetype;
}

interface SectorBreakdown {
  automationJobs: number;
  category: string;
  totalEmployment: number;
  share: number;            // % of state employment (matched only)
  weightedNetRisk100: number;
  pctHighRiskTime: number;
  pctMediumRiskTime: number;
  pctLowRiskTime: number;
  occupationCount: number;
}

interface OccRiskFile {
  generatedAt: string;
  occupations: OccRisk[];
}

interface BlsCrosswalk {
  year: number;
  bySoc: Record<string, { slug: string; jobs: number }>;
}

const PRETTY_CATEGORY: Record<string, string> = {
  "office-and-administrative-support": "Office & Administrative Support",
  "business-and-financial": "Business & Financial Operations",
  "computer-and-information-technology": "Computer & IT",
  "math": "Mathematical",
  "architecture-and-engineering": "Architecture & Engineering",
  "life-physical-and-social-science": "Life, Physical & Social Science",
  "community-and-social-service": "Community & Social Service",
  "legal": "Legal",
  "education-training-and-library": "Education & Library",
  "arts-and-design": "Arts & Design",
  "media-and-communication": "Media & Communication",
  "entertainment-and-sports": "Entertainment & Sports",
  "healthcare": "Healthcare",
  "protective-service": "Protective Service",
  "food-preparation-and-serving": "Food Preparation & Serving",
  "building-and-grounds-cleaning": "Building & Grounds Cleaning",
  "personal-care-and-service": "Personal Care & Service",
  "sales": "Sales",
  "farming-fishing-and-forestry": "Farming, Fishing & Forestry",
  "construction-and-extraction": "Construction & Extraction",
  "installation-maintenance-and-repair": "Installation, Maintenance & Repair",
  "production": "Production",
  "transportation-and-material-moving": "Transportation & Material Moving",
  "management": "Management",
  "military": "Military",
};

/**
 * Expanded score only. Use the published BLS national employment of each
 * linked line once, even where several SOCs share one broad profile. The
 * fallback covers all rated lines within the same two-digit SOC group,
 * including math alongside IT and media and entertainment alongside design.
 * Keep this calculation in sync with oews_common.major_scores.
 */
function majorScores(crosswalk: BlsCrosswalk, scores: Map<string, OccRisk>) {
  const groups = new Map<string, { jobs: number; weighted: number }>();
  for (const [soc, line] of Object.entries(crosswalk.bySoc)) {
    const score = scores.get(line.slug);
    if (!score || !line.jobs) continue;
    const prefix = soc.slice(0, 2);
    const group = groups.get(prefix) ?? { jobs: 0, weighted: 0 };
    group.jobs += line.jobs;
    group.weighted += line.jobs * score.netRisk100;
    groups.set(prefix, group);
  }
  return new Map([...groups].map(([prefix, g]) => [prefix, g.weighted / g.jobs]));
}

interface StateOcc {
  slug: string | null;
  soc: string;
  employment: number | null;
}

interface StateRow {
  fips: string;
  abbr: string;
  title: string;
  totalEmployment: number | null;
  occupations: StateOcc[];
}

interface StateFile {
  generatedAt: string;
  year: number;
  source: string;
  states: StateRow[];
}

interface StateRiskOut {
  fips: string;
  abbr: string;
  title: string;
  totalEmployment: number;
  matchedEmployment: number; // jobs in SOCs directly linked to a scored profile
  fullEmployment: number;    // matched + fallback (SOC major-group)
  coverage: number;          // matched / total, 0-1
  fullCoverage: number;      // (matched + fallback) / total, 0-1
  weightedNetRisk100: number; // matched-only (historical metric)
  weightedNetRisk: number;
  weightedNetRisk100Full: number; // with SOC major-group fallback
  weightedPctHighRiskTime: number;
  topRiskOccupations: { slug: string; title: string; employment: number; netRisk100: number }[];
  occupationCount: number;
  /** Per-BLS-major-group breakdown for the sector heatmap. */
  sectors: SectorBreakdown[];
  /** Employment share of each JobsData classification (sum to 1.0). */
  archetypeMix: Record<Archetype, number>;
  /** Pre-rendered narrative sentence for the region. */
  narrative: string;
}

async function main() {
  const root = path.resolve(__dirname, "..");
  const occPath = path.join(root, "src/data/risk/occupation-risk.json");
  const stPath = path.join(root, "src/data/regional/state-occupation-employment.json");
  const linkPath = path.join(root, "src/data/bls-occupation-crosswalk.json");
  const outPath = path.join(root, "src/data/risk/state-risk.json");

  const occ: OccRiskFile = JSON.parse(await fs.readFile(occPath, "utf8"));
  const st: StateFile = JSON.parse(await fs.readFile(stPath, "utf8"));
  const crosswalk: BlsCrosswalk = JSON.parse(await fs.readFile(linkPath, "utf8"));
  if (crosswalk.year !== st.year) throw new Error("BLS matrix and OEWS years differ");
  const occBySlug = new Map(occ.occupations.map(o => [o.slug, o]));
  const fallback = majorScores(crosswalk, occBySlug);

  const states: StateRiskOut[] = [];

  for (const s of st.states) {
    let sumWeight = 0;
    let sumRisk100 = 0;
    let sumRisk = 0;
    let sumPctHigh = 0;
    let sumFullWeight = 0;
    let sumFullRisk100 = 0;
    const jobsByProfile = new Map<string, number>();
    /** Per-category accumulator for the sector breakdown. */
    const sectorAcc = new Map<string, { jobs: number; automation: number; risk100: number; hi: number; md: number; lo: number; n: number }>();

    const archetypeJobs: Record<Archetype, number> = {
      "automation-risk": 0,
      "reorganize": 0,
      "grow": 0,
      "less-change": 0,
    };

    for (const sOcc of s.occupations) {
      if ((crosswalk.bySoc[sOcc.soc]?.slug ?? null) !== sOcc.slug) {
        throw new Error(`Stale SOC link for ${sOcc.soc}. Run npm run build:oews-state`);
      }
      if (!sOcc.employment) continue;
      const w = sOcc.employment;

      const o = sOcc.slug ? occBySlug.get(sOcc.slug) : null;
      if (o) {
        sumWeight += w;
        sumRisk100 += o.netRisk100 * w;
        sumRisk += o.netRisk * w;
        sumPctHigh += o.pctHighRiskTime * w;
        sumFullWeight += w;
        sumFullRisk100 += o.netRisk100 * w;
        jobsByProfile.set(o.slug, (jobsByProfile.get(o.slug) ?? 0) + w);

        // Accumulate per-category — both for sector breakdown
        const acc = sectorAcc.get(o.category) ?? { jobs: 0, automation: 0, risk100: 0, hi: 0, md: 0, lo: 0, n: 0 };
        acc.jobs += w;
        if (o.archetype === "automation-risk") acc.automation += w;
        acc.risk100 += o.netRisk100 * w;
        acc.hi += o.pctHighRiskTime * w;
        acc.md += o.pctMediumRiskTime * w;
        acc.lo += o.pctLowRiskTime * w;
        acc.n += 1;
        sectorAcc.set(o.category, acc);

        if (o.archetype) {
          archetypeJobs[o.archetype] += w;
        }
      } else {
        // Unscored SOC — apply SOC major-group fallback if possible
        const fb = fallback.get(sOcc.soc.slice(0, 2));
        if (fb !== undefined) {
          sumFullWeight += w;
          sumFullRisk100 += fb * w;
        }
      }
    }

    if (!sumWeight || !s.totalEmployment) throw new Error(`Missing OEWS coverage in ${s.abbr}`);

    // Multiple detailed SOCs can contribute to one broad profile link.
    const rowsWithRisk = [...jobsByProfile].map(([slug, employment]) => {
      const { title, netRisk100 } = occBySlug.get(slug)!;
      return { slug, title, employment, netRisk100 };
    }).sort((a, b) => b.netRisk100 - a.netRisk100 || b.employment - a.employment);

    const totalEmp = s.totalEmployment;

    // Materialize per-category sector breakdown, sorted by weighted risk
    const sectors: SectorBreakdown[] = Array.from(sectorAcc.entries())
      .map(([category, acc]) => ({
        category,
        totalEmployment: acc.jobs,
        automationJobs: acc.automation,
        share: Math.round(10_000 * acc.jobs / sumWeight) / 100,
        weightedNetRisk100: Math.round(acc.risk100 / acc.jobs),
        pctHighRiskTime: Number((acc.hi / acc.jobs).toFixed(1)),
        pctMediumRiskTime: Number((acc.md / acc.jobs).toFixed(1)),
        pctLowRiskTime: Number((acc.lo / acc.jobs).toFixed(1)),
        occupationCount: acc.n,
      }))
      .sort((a, b) => b.weightedNetRisk100 - a.weightedNetRisk100);

    // Normalize archetype mix to shares
    const arcTotal = (Object.values(archetypeJobs) as number[]).reduce((s, x) => s + x, 0);
    const archetypeMix: Record<Archetype, number> = {
      "automation-risk": arcTotal > 0 ? archetypeJobs["automation-risk"] / arcTotal : 0,
      "reorganize": arcTotal > 0 ? archetypeJobs["reorganize"] / arcTotal : 0,
      "grow": arcTotal > 0 ? archetypeJobs["grow"] / arcTotal : 0,
      "less-change": arcTotal > 0 ? archetypeJobs["less-change"] / arcTotal : 0,
    };

    if (arcTotal !== sumWeight) throw new Error(`Unclassified occupation in ${s.abbr}`);
    const leaders = [...sectors].sort((a, b) => b.share - a.share).slice(0, 2)
      .map(row => `${PRETTY_CATEGORY[row.category] ?? row.category} (${row.share.toFixed(1)}%)`);
    const narrative = `Largest groups among directly matched jobs include ${leaders.join(" and ")}.`;

    states.push({
      fips: s.fips,
      abbr: s.abbr,
      title: s.title,
      totalEmployment: totalEmp,
      matchedEmployment: sumWeight,
      fullEmployment: sumFullWeight,
      coverage: totalEmp > 0 ? sumWeight / totalEmp : 0,
      fullCoverage: totalEmp > 0 ? sumFullWeight / totalEmp : 0,
      weightedNetRisk100: Math.round(sumRisk100 / sumWeight),
      weightedNetRisk: Number((sumRisk / sumWeight).toFixed(2)),
      weightedNetRisk100Full: Math.round(sumFullRisk100 / sumFullWeight),
      weightedPctHighRiskTime: Number((sumPctHigh / sumWeight).toFixed(1)),
      topRiskOccupations: rowsWithRisk.slice(0, 5),
      occupationCount: sectors.reduce((count, sector) => count + sector.occupationCount, 0),
      sectors,
      archetypeMix,
      narrative,
    });
  }

  states.sort((a, b) => b.weightedNetRisk100Full - a.weightedNetRisk100Full);

  const out = {
    generatedAt: new Date().toISOString(),
    modelGeneratedAt: occ.generatedAt,
    source: st.source,
    methodology:
      "Automation shares and weightedNetRisk100 use only published workplace job counts linked by a detailed BLS occupation code to a scored profile. The expanded index weightedNetRisk100Full also assigns otherwise unscored jobs the mean score for their two-digit occupation group, weighted by national BLS matrix employment in scored lines. Suppressed employment is excluded from both calculations.",
    stateCount: states.length,
    states,
  };

  await fs.writeFile(outPath, JSON.stringify(out, null, 2));
  console.error(`Wrote ${outPath}`);

  // Print top 5 / bottom 5 for sanity check
  console.log("\nTop 5 (expanded score rank):");
  for (const s of states.slice(0, 5)) {
    console.log(
      `  ${s.abbr} ${s.title.padEnd(22)} full=${s.weightedNetRisk100Full} matched=${s.weightedNetRisk100} matchCov=${(s.coverage * 100).toFixed(0)}% fullCov=${(s.fullCoverage * 100).toFixed(0)}%`,
    );
  }
  console.log("\nBottom 5 (expanded score rank):");
  for (const s of states.slice(-5)) {
    console.log(
      `  ${s.abbr} ${s.title.padEnd(22)} full=${s.weightedNetRisk100Full} matched=${s.weightedNetRisk100} matchCov=${(s.coverage * 100).toFixed(0)}% fullCov=${(s.fullCoverage * 100).toFixed(0)}%`,
    );
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
