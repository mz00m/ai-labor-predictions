/**
 * JobsData detailed occupation model, shared by the map and job profiles.
 * The five-factor score and the four occupation classes answer different
 * questions. Neither estimates the probability of a job disappearing.
 *
 * Task scores combine an exposure rating, assumed adoption and cost
 * parameters, and O*NET importance. Task shares are importance weights
 * across the displayed activities. They do not measure working time.
 */
import {
  estimateComplementarityFromTasks,
  getEffectiveDimensions,
  dimensionalityAdjustment,
  clamp010,
  computeNetRisk,
} from "./scoring-shared";
import {
  CATEGORY_ADOPTION_LAG,
  CATEGORY_DECLINE_RATES,
  type TaskCategory,
} from "../data/task-categories";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Raw shape of one record in src/data/enriched-occupations.json. */
export interface EnrichedOccupationTask {
  name: string;
  category: TaskCategory;
  importance: number; // O*NET 1-5 scale
}

export interface EnrichedOccupation {
  slug: string;
  title: string;
  onetCode: string;
  onetCodes: string[];
  onetCoverage: number;
  category: string; // BLS major group, e.g. "business-and-financial"
  pay: number | null;
  jobs: number | null;
  education: string;
  exposure: number; // 0-10, Gemini rating from the Jobs dataset
  taskComposition: Record<string, number>; // 8 categories summing ~ 1.0
  tasks: EnrichedOccupationTask[];
}

export type RiskBucket = "low" | "medium" | "high";

export interface TaskRiskBreakdown {
  taskName: string;
  category: TaskCategory;
  importance: number;
  riskScore: number; // 0-100
  riskBucket: RiskBucket;
}

/**
 * JobsData classifications inspired by the AI Jobs Transition Framework:
 *   - automation-risk: high exposure, weak human necessity, low elasticity
 *   - reorganize:      high exposure, strong human necessity, low elasticity
 *   - grow:            high exposure, high demand elasticity
 *   - less-change:     low/moderate exposure
 */
export type OpenAIArchetype = "automation-risk" | "reorganize" | "grow" | "less-change";

export interface DetailedOccupationRisk {
  slug: string;
  title: string;
  onetCode: string;
  onetCodes: string[];
  onetCoverage: number;
  category: string;
  jobs: number;
  pay: number;
  exposure: number;

  // 5-dimension scores (0-10, same convention as composite-risk.ts)
  technicalExposure: number;
  adoptionSpeed: number;
  adaptability: number;
  demandElasticity: number;
  complementarity: number;

  // Composite
  netRisk: number; // 0-10
  netRisk100: number; // 0-100, rounded for display

  // Task-level rollup
  tasks: TaskRiskBreakdown[];
  pctHighRiskTime: number; // % of activity importance in HIGH bucket
  pctMediumRiskTime: number;
  pctLowRiskTime: number;
  effectiveDimensions: number;

  /** JobsData classification, separate from the net score. */
  archetype: OpenAIArchetype;
}

// ---------------------------------------------------------------------------
// Education ladder (per spec)
// ---------------------------------------------------------------------------

/**
 * Cumulative education levels (0 = none, 1 = doctoral/professional).
 *
 * Spec uses "No formal education credential"; the enriched dataset actually
 * carries "No formal educational credential". Both are accepted. Some
 * occupations have `""` or `"See How to Become One"` (BLS catch-all for
 * jobs where formal credentials don't apply); treat those as ~entry level
 * but slightly above none-required, since they often imply apprenticeship
 * or on-the-job training.
 */
const EDUCATION_TIER: Record<string, number> = {
  "No formal education credential": 0,
  "No formal educational credential": 0,
  "High school diploma or equivalent": 0.2,
  "Some college, no degree": 0.4,
  "Postsecondary nondegree award": 0.5,
  "Associate's degree": 0.55,
  "Bachelor's degree": 0.7,
  "Master's degree": 0.85,
  "Doctoral or professional degree": 1.0,
};

function educationTier(education: string): number {
  if (EDUCATION_TIER[education] !== undefined) return EDUCATION_TIER[education];
  // Fallbacks: "" or "See How to Become One" -> treat as HS-equivalent baseline.
  return 0.2;
}

// ---------------------------------------------------------------------------
// Demand response. These are JobsData assumptions on a 0–10 scale,
// inspired by the OpenAI framework. They are not econometric estimates.
const ELASTICITY_BASE: Record<string, number> = {
  // High — discretionary or information-product (cost decline can expand market)
  "arts-and-design": 8,
  "media-and-communication": 7,
  "entertainment-and-sports": 7,
  "sales": 7,
  "computer-and-information-technology": 7,
  "architecture-and-engineering": 6,
  "math": 6,

  // Moderate — partial discretionary, partial constrained
  "business-and-financial": 5,
  "office-and-administrative-support": 5,
  "food-preparation-and-serving": 6,
  "personal-care-and-service": 5,
  "management": 4, // demand for executives is hard-capped per organization
  "life-physical-and-social-science": 5,

  // Mixed physical work — output expansion possible but bounded
  "production": 5,
  "transportation-and-material-moving": 5,
  "construction-and-extraction": 5,
  "installation-maintenance-and-repair": 5,
  "building-and-grounds-cleaning": 5,
  "farming-fishing-and-forestry": 4,

  // Low — public service, budget-constrained, fixed scheduling
  "community-and-social-service": 3,
  "education-training-and-library": 3,

  // Very low — regulated, essential, reimbursement-bound, hard demand cap
  "legal": 2,
  "healthcare": 2,
  "protective-service": 1,
  "military": 1,
};

// Apply adjustments only to actual profile slugs. Never apply a value
// for one detailed occupation to a whole profile based on similar wording.
const ELASTICITY_OVERRIDES: Record<string, number> = {
  "firefighters": 1,
  "physical-therapists": 5,
  "childcare-workers": 5,
  "special-education-teachers": 3,
  "software-developers": 8,
  "graphic-designers": 9,
  "editors": 6,
  "dental-hygienists": 5,
};

function occupationElasticityScore(
  slug: string,
  category: string,
  payPercentile: number
): number {
  // 1. JobsData occupation override
  const override = ELASTICITY_OVERRIDES[slug];
  if (override !== undefined) return clamp010(override);

  // 2. Category base
  const base = ELASTICITY_BASE[category];
  if (base === undefined) throw new Error(`Missing demand response assumption for ${category}`);

  // 3. Top-decile pay adjustment: very high earners have hard demand caps
  //    (one CEO per firm, partner-track in law, etc.) so even cheaper output
  //    doesn't unlock proportional new demand. Shave 1 point.
  const adj = payPercentile >= 0.9 ? -1 : 0;

  return clamp010(base + adj);
}

// ---------------------------------------------------------------------------
// Adoption speed from task composition
// ---------------------------------------------------------------------------

/**
 * Weighted adoption-lag in years for the occupation. Each task category
 * contributes its importance share * its institutional adoption lag.
 *
 * Range floor: 1.5y (pure information-processing).
 * Range ceiling: 4.5y (pure interpersonal).
 */
function weightedAdoptionLag(taskComposition: Record<string, number>): number {
  let totalShare = 0;
  let weightedLag = 0;
  for (const [category, share] of Object.entries(taskComposition)) {
    const lag = CATEGORY_ADOPTION_LAG[category as TaskCategory];
    if (lag === undefined) continue;
    weightedLag += share * lag;
    totalShare += share;
  }
  if (totalShare <= 0) return 3.0; // safe midpoint fallback
  return weightedLag / totalShare;
}

/**
 * Convert weighted lag (years) to a 0-10 adoption-speed score.
 * 1.5y -> 10 (fastest); 4.5y -> 0 (slowest).
 * Designed to land info-processing-heavy occupations near ~8 and
 * physical-manual-heavy ones near ~3 in practice.
 */
function adoptionSpeedFromLag(lagYears: number): number {
  return clamp010(10 - (lagYears - 1.5) / 0.3);
}

// ---------------------------------------------------------------------------
// Task-level risk
// ---------------------------------------------------------------------------

function taskRiskScore(
  exposure: number,
  task: EnrichedOccupationTask
): number {
  const base = exposure * 10; // 0-100 scale
  const lag = CATEGORY_ADOPTION_LAG[task.category];
  const decline = CATEGORY_DECLINE_RATES[task.category];
  // Defensive: if task category is unknown to the taxonomy, fall back to
  // mid-range factors rather than NaN-ing the row.
  const adoptionFactor =
    lag !== undefined ? 1 - (lag - 1.5) / 3 : 0.5;
  const declineFactor = decline !== undefined ? 1 + decline : 1.0;
  const importanceFactor = Math.max(0, Math.min(1, task.importance / 5));
  const raw = base * adoptionFactor * declineFactor * importanceFactor;
  return Math.max(0, Math.min(100, raw));
}

function bucketFor(score: number): RiskBucket {
  if (score > 66) return "high";
  if (score >= 33) return "medium";
  return "low";
}

// ---------------------------------------------------------------------------
// Pay percentile helper
// ---------------------------------------------------------------------------

/**
 * Builds a pay-percentile function from the full set of occupations. Returns
 * a percentile in [0, 1] for any given pay (handles nulls as 0 = bottom).
 */
function buildPayPercentile(
  occupations: EnrichedOccupation[]
): (pay: number | null) => number {
  const pays = occupations
    .map((o) => o.pay)
    .filter((p): p is number => typeof p === "number" && Number.isFinite(p))
    .sort((a, b) => a - b);
  const n = pays.length;
  if (n === 0) return () => 0.5;

  return (pay: number | null) => {
    if (typeof pay !== "number" || !Number.isFinite(pay)) return 0;
    // Count entries strictly less than pay; ties get the lower-rank percentile.
    let lo = 0;
    let hi = n;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (pays[mid] < pay) lo = mid + 1;
      else hi = mid;
    }
    return lo / n;
  };
}

// ---------------------------------------------------------------------------
// Per-occupation scoring
// ---------------------------------------------------------------------------

export interface ScoreOptions {
  payPercentile: (pay: number | null) => number;
}

export function scoreOccupation(
  occ: EnrichedOccupation,
  opts: ScoreOptions
): DetailedOccupationRisk {
  if (!occ.tasks.length || !(occ.onetCoverage >= 0.5 && occ.onetCoverage <= 1) ||
      !occ.onetCodes?.length || !Number.isFinite(occ.exposure)) {
    throw new Error(`Missing occupation inputs for ${occ.slug}`);
  }
  // 1. Technical exposure: carry through (already 0-10).
  const technicalExposure = clamp010(occ.exposure);

  // 2. Adoption speed: derived from taskComposition * CATEGORY_ADOPTION_LAG.
  const lagYears = weightedAdoptionLag(occ.taskComposition);
  const adoptionSpeed = adoptionSpeedFromLag(lagYears);

  // 3. Adaptability: pay percentile + education tier, equally weighted.
  const payPct = opts.payPercentile(occ.pay);
  const eduTier = educationTier(occ.education);
  const adaptability = clamp010((payPct * 0.5 + eduTier * 0.5) * 10);

  // 4. Assumed demand response by category, title and pay rank.
  const demandElasticity = occupationElasticityScore(
    occ.slug,
    occ.category,
    payPct
  );

  // 5. Complementarity: task-composition estimate + dimensionality adjustment.
  const effectiveDims = getEffectiveDimensions(occ.taskComposition);
  const complementarityBase = estimateComplementarityFromTasks(
    occ.taskComposition
  );
  const dimAdj = dimensionalityAdjustment(effectiveDims, false);
  const complementarity = clamp010(complementarityBase + dimAdj);

  // Composite
  const netRisk = computeNetRisk({
    technicalExposure,
    adoptionSpeed,
    adaptability,
    demandElasticity,
    complementarity,
  });

  // Task-level breakdown + importance-weighted bucket rollup
  const tasks: TaskRiskBreakdown[] = (occ.tasks ?? []).map((t) => {
    const score = taskRiskScore(occ.exposure, t);
    return {
      taskName: t.name,
      category: t.category,
      importance: t.importance,
      riskScore: score,
      riskBucket: bucketFor(score),
    };
  });

  const totalImportance = tasks.reduce((s, t) => s + t.importance, 0);
  let high = 0;
  let med = 0;
  let low = 0;
  for (const t of tasks) {
    if (t.riskBucket === "high") high += t.importance;
    else if (t.riskBucket === "medium") med += t.importance;
    else low += t.importance;
  }
  const pctHighRiskTime = totalImportance > 0 ? (high / totalImportance) * 100 : 0;
  const pctMediumRiskTime = totalImportance > 0 ? (med / totalImportance) * 100 : 0;
  const pctLowRiskTime = totalImportance > 0 ? (low / totalImportance) * 100 : 0;

  return {
    slug: occ.slug,
    title: occ.title,
    onetCode: occ.onetCode,
    onetCodes: occ.onetCodes,
    onetCoverage: occ.onetCoverage,
    category: occ.category,
    jobs: typeof occ.jobs === "number" ? occ.jobs : 0,
    pay: typeof occ.pay === "number" ? occ.pay : 0,
    exposure: occ.exposure,

    technicalExposure,
    adoptionSpeed,
    adaptability,
    demandElasticity,
    complementarity,

    netRisk,
    netRisk100: Math.round(netRisk * 10),

    tasks,
    pctHighRiskTime,
    pctMediumRiskTime,
    pctLowRiskTime,
    effectiveDimensions: effectiveDims,
    archetype: classifyArchetype({
      technicalExposure,
      demandElasticity,
      complementarity,
      taskComposition: occ.taskComposition,
      category: occ.category,
    }),
  };
}

// The JobsData rule treats these five broad groups as a proxy for
// in-person service, licensing and regulatory constraints.
const REGULATED_NECESSITY_CATEGORIES = new Set([
  "healthcare",
  "legal",
  "education-training-and-library",
  "protective-service",
  "community-and-social-service",
]);

function classifyArchetype(args: {
  technicalExposure: number;
  demandElasticity: number;
  complementarity: number;
  taskComposition: Record<string, number>;
  category: string;
}): OpenAIArchetype {
  const {
    technicalExposure,
    demandElasticity,
    complementarity,
    taskComposition,
    category,
  } = args;

  // Task-share proxy for physical / interpersonal necessity. Coordination
  // is dropped — cognitive coordination is exactly what AI is now doing, so
  // it shouldn't count as "person required for delivery."
  const humanNecessityShare =
    (taskComposition["physical-manual"] ?? 0) +
    (taskComposition["interpersonal"] ?? 0);

  // Necessity hits when ANY is true:
  //  - Physical/interpersonal importance weight of at least 30%, OR
  //  - Regulatory/licensure/relational category AND a non-trivial complementarity
  //    (so secretaries in healthcare admin don't get the protection).
  const highNecessity =
    humanNecessityShare >= 0.30 ||
    (REGULATED_NECESSITY_CATEGORIES.has(category) && complementarity >= 5);

  if (technicalExposure < 5) {
    return "less-change";
  }
  if (demandElasticity >= 7) {
    return "grow";
  }
  if (highNecessity) {
    return "reorganize";
  }
  return "automation-risk";
}

/**
 * Retain all valid pay observations as the reference distribution even if
 * a profile has insufficient activities. Never fabricate tasks or count an
 * unrated title as a low-risk or high-risk job.
 */
export function scoreAllOccupations(
  occupations: EnrichedOccupation[]
): DetailedOccupationRisk[] {
  const payPercentile = buildPayPercentile(occupations);
  return occupations.filter(o => o.tasks.length > 0 && (o.jobs ?? 0) > 0)
    .map(occ => scoreOccupation(occ, { payPercentile }));
}
