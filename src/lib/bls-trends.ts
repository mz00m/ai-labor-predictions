import blsData from "@/data/signals/bls_employment.json";
import taxonomy from "@/data/signals/taxonomy.json";

interface BlsSeries {
  id: string;
  name: string;
  industry: string;
  data: { month: string; value: number }[];
}

export interface BlsTrend {
  industry: string;
  label: string;
  /** % change over 3 months */
  m3: number | null;
  /** % change over 12 months */
  m12: number | null;
  /** % change over 36 months */
  m36: number | null;
  /** Most recent month shared by every component */
  asOf: string;
  /** Series names averaged */
  seriesNames: string[];
}

/**
 * Slug → industry mapping.
 * Maps each prediction slug to its most relevant BLS industry from taxonomy.
 */
const SLUG_TO_INDUSTRY: Record<string, string> = {
  // Displacement
  "tech-sector-displacement": "software_it",
  "white-collar-professional-displacement": "office",
  "creative-industry-displacement": "creative",
  "education-sector-displacement": "education",
  "healthcare-admin-displacement": "healthcare",
  "customer-service-automation": "customer_service",
  // Wages
  "median-wage-impact": "manufacturing", // broad economy proxy
  "entry-level-wage-impact": "office",
  "freelancer-rate-impact": "creative",
};

function computePercentChange(
  data: BlsSeries["data"],
  asOf: string,
  monthsBack: number
): number | null {
  const [year, month] = asOf.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 - monthsBack, 1));
  const previousMonth = date.toISOString().slice(0, 7);
  const latest = data.find((d) => d.month === asOf);
  const baseline = data.find((d) => d.month === previousMonth);
  if (!latest || !baseline || baseline.value <= 0) return null;
  return ((latest.value - baseline.value) / baseline.value) * 100;
}

/**
 * Compute trend for a BLS industry by averaging across all its CES series.
 */
function computeIndustryTrend(industry: string): BlsTrend | null {
  const series = (blsData.series as BlsSeries[]).filter(
    (s) => s.industry === industry
  );
  if (series.length === 0) return null;
  // The historic snapshot labels this BLS movie/sound-recording series as software.
  // Don't publish a partial industry average or relabel it as if it were comparable.
  if (series.some((s) => s.id === "CEU5051200001" && s.name === "Software publishers")) return null;
  // This display is explicitly for unadjusted observations.
  if (series.some((s) => !s.id.startsWith("CEU"))) return null;

  const industryDef = (taxonomy.industries as Record<string, { label: string }>)[industry];
  if (!industryDef) return null;

  const asOf = series[0].data
    .map((d) => d.month)
    .filter((month) => series.every((s) => s.data.some((d) => d.month === month)))
    .sort()
    .pop();
  if (!asOf) return null;
  function averageChange(monthsBack: number) {
    if (!asOf) return null;
    const changes = series.map((s) => computePercentChange(s.data, asOf, monthsBack));
    if (changes.some((v) => v === null)) return null;
    return changes.reduce<number>((total, v) => total + (v ?? 0), 0) / changes.length;
  }

  return {
    industry,
    label: industryDef.label,
    m3: null,
    m12: averageChange(12),
    m36: averageChange(36),
    asOf,
    seriesNames: series.map((s) => s.name),
  };
}

// Cache computed trends
let trendsCache: Map<string, BlsTrend> | null = null;

function getTrendsMap(): Map<string, BlsTrend> {
  if (trendsCache) return trendsCache;
  trendsCache = new Map();
  for (const industry of Object.keys(taxonomy.industries)) {
    const trend = computeIndustryTrend(industry);
    if (trend) trendsCache.set(industry, trend);
  }
  return trendsCache;
}

/**
 * Get BLS employment trend for a prediction slug.
 * Returns null if no BLS mapping exists for this slug.
 */
export function getBlsTrendForSlug(slug: string): BlsTrend | null {
  const industry = SLUG_TO_INDUSTRY[slug];
  if (!industry) return null;
  return getTrendsMap().get(industry) || null;
}

/**
 * Get all available BLS trends keyed by prediction slug.
 */
export function getAllBlsTrends(): Record<string, BlsTrend> {
  const result: Record<string, BlsTrend> = {};
  for (const [slug, industry] of Object.entries(SLUG_TO_INDUSTRY)) {
    const trend = getTrendsMap().get(industry);
    if (trend) result[slug] = trend;
  }
  return result;
}
