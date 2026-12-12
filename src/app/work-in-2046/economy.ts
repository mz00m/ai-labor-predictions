import { OCCUPATION_GROUPS, type OccupationGroup } from "@/data/economy-occupations";

// Years of results from the capability and adoption models. All four rates
// are fractions. Use is conditional on capability, not the share of firms.
export type RolloutPoint = {
  year: number;
  digital: number;
  physical: number;
  digitalUse: number;
  physicalUse: number;
};

export type EconomyInputs = {
  annualGrowth: number; // annual % change in the underlying volume of work
  rework: number; // % of automated time needed for human checks and corrections
  rebound: number; // % of remaining savings used for additional work
};

// Illustrative demand growth, close to the scale of the BLS all-occupation
// projection (+3.5% over 2025–35). The BLS series has a different universe
// and embeds technology effects. No BLS forecast is multiplied into this path.
// https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm
export const economicDefaults: EconomyInputs = {
  annualGrowth: 0.3,
  rework: 20,
  rebound: 50,
};

// Original reported estimates, before JobsData's rounding to thousands.
// BLS May 2025 OEWS, national_M2025_dl.xlsx, O_GROUP=major, TOT_EMP by OCC_CODE.
// https://www.bls.gov/oes/special-requests/oesm25nat.zip
const employment: Record<string, number> = {
  "11-0000": 11132700, "13-0000": 10537240, "15-0000": 5260110, "17-0000": 2617130,
  "19-0000": 1473260, "21-0000": 2668680, "23-0000": 1305620, "25-0000": 9100570,
  "27-0000": 2046290, "29-0000": 9823860, "31-0000": 7901670, "33-0000": 3776610,
  "35-0000": 13680750, "37-0000": 4548260, "39-0000": 3255790, "41-0000": 13424300,
  "43-0000": 17753430, "45-0000": 435200, "47-0000": 6425160, "49-0000": 6086190,
  "51-0000": 8565760, "53-0000": 13677150,
};

type Candidates = { digital: number; physical: number }; // hours per 100 now paid

// Editorial screen on the site's O*NET-informed estimates of time in eight
// activities. The weights are assumptions. The two task pools never overlap.
// Leave interpersonal time and some work needing physical presence to people.
function candidates(t: OccupationGroup["taskComposition"]): Candidates {
  return {
    digital: 100 * (t["information-processing"] + 0.75 * t.communication
      + 0.5 * (t["analysis-decision"] + t["creative-generative"])
      + 0.25 * (t["coordination-management"] + t["technical-specialized"])),
    physical: 100 * 0.75 * t["physical-manual"],
  };
}

const occupations = OCCUPATION_GROUPS.map(({ id, socCode, title, shortTitle, taskComposition }) => ({
  id, socCode, title, shortTitle, base: employment[socCode], ...candidates(taskComposition),
}));

// Count only work automated after the starting year. If 20% was already
// automated and 60% now is, half of the remaining workload has switched.
// The no-new-automation reference floors incremental use at zero.
function additional(current: number, initial: number) {
  return initial >= 1 ? 0 : Math.max(0, current - initial) / (1 - initial);
}

// The same calculation supports narrower careers with their own estimated
// task mix and demand path. Volume is an index (100 = initial workload).
// Savings are in hours per 100, with demand applied once, only to the index.
export function impact(job: Candidates, point: RolloutPoint, start: RolloutPoint, input: EconomyInputs, volume = 100) {
  const digital = job.digital * additional(point.digital * point.digitalUse, start.digital * start.digitalUse);
  const physical = job.physical * additional(point.physical * point.physicalUse, start.physical * start.physicalUse);
  const gross = digital + physical;
  const keep = 1 - input.rework / 100;
  const checks = gross * (1 - keep);
  const digitalSaved = digital * keep;
  const physicalSaved = physical * keep;
  const saved = digitalSaved + physicalSaved;
  const time = 100 - saved;
  const reused = saved * input.rebound / 100;
  const paid = time + reused;
  return {
    digitalSaved, physicalSaved, gross, checks, saved, reused, time, volume,
    index: volume * paid / 100,
    withoutRobots: volume * (100 - digitalSaved * (1 - input.rebound / 100)) / 100,
    breakEven: paid > 0 ? 10000 / paid : Infinity,
  };
}

type Workload = {
  base: number;
  reference: number;
  gross: number;
  checks: number;
  released: number;
  reused: number;
  required: number;
  gap: number;
  change: number;
  saved: number;
};
export type GroupImpact = (typeof occupations)[number] & Workload & {
  digitalSaved: number;
  physicalSaved: number;
};
export type EconomyPoint = Workload & { year: number; groups: GroupImpact[] };

// Hours expressed in equivalent jobs, assuming constant average hours per
// job within each group. A reduction in required hours is not a layoff count.
function workload(base: number, reference: number, gross: number, input: EconomyInputs): Workload {
  // The two fractions are common to every group, so applying them to the
  // sum is equivalent to applying them separately. Full reuse closes the
  // gap exactly even when the underlying job equivalents are fractional.
  const checks = gross * (input.rework / 100);
  const released = gross - checks;
  const reused = released * (input.rebound / 100);
  const gap = reused - released;
  const required = reference + gap;
  return { base, reference, gross, checks, released, reused, required, gap,
    change: 100 * (required / base - 1), saved: 100 * released / reference };
}

export function economy(points: readonly RolloutPoint[], input: EconomyInputs): EconomyPoint[] {
  if (!points.length) return [];
  const start = points[0];
  return points.map(point => {
    const growth = (1 + input.annualGrowth / 100) ** (point.year - start.year);
    const groups = occupations.map(group => {
      const reference = group.base * growth;
      const share = impact(group, point, start, input);
      const units = reference / 100;
      const stats = workload(group.base, reference, units * share.gross, input);
      return { ...group, ...stats, digitalSaved: share.digitalSaved, physicalSaved: share.physicalSaved };
    });
    // Add unrounded equivalent jobs before computing national percentages.
    const sum = (field: keyof Workload) => groups.reduce((total, group) => total + group[field], 0);
    const total = workload(sum("base"), sum("reference"), sum("gross"), input);
    return { year: point.year, groups, ...total };
  });
}
