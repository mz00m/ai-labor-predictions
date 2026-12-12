// Firm diffusion sits between capability and labor demand. No jobs, wages,
// target employment totals or occupation forecasts enter the calculation.
export type AdoptionInputs = {
  softwareCostDecline: number; // percent reduction from the preceding year's cost
  robotCostDecline: number;
  rolloutYears: number; // time to close about 63% of a fixed rollout gap
};

export type AdoptionPoint = {
  year: number;
  digitalFirms: number;  // share of firms using any AI (proxy for digital use)
  physicalFirms: number; // production robots, including conventional machines
  digitalReach: number;  // estimated employment at adopting firms
  physicalReach: number;
  digitalUse: number;    // deployed share OF technically feasible candidate hours
  physicalUse: number;   // includes reach, economics and rollout, before rework
  softwareCost: number;  // cost of a given capability, 2026 = 100
  robotCost: number;
};

export const adoptionPresets: Record<"slow" | "central" | "fast", AdoptionInputs> = {
  slow:    { softwareCostDecline: 15, robotCostDecline: 3,  rolloutYears: 6 },
  central: { softwareCostDecline: 35, robotCostDecline: 10, rolloutYears: 3 },
  fast:    { softwareCostDecline: 60, robotCostDecline: 25, rolloutYears: 1 },
};

// Source snapshots frozen on December 12, 2026. The ABS and BTOS count
// different populations over different windows. The two shares can overlap.
export const adoptionSources = {
  btos: "https://www.census.gov/hfp/btos/downloads/National.xlsx",
  ces: "https://www.census.gov/library/working-papers/2026/adrm/CES-WP-26-25.html",
  abs: "https://ncses.nsf.gov/pubs/nsf25303/assets/data-tables/tables/nsf25303-tab081.xlsx",
  susb: "https://www.census.gov/data/tables/2022/econ/susb/2022-susb-annual.html",
} as const;

// 2023 ABS Table 81, use of robotics in production during 2020–22, by firm
// size. Weight the reported rates by 2022 SUSB employment in the same bands
// to approximate worker reach. Assume no further size effects within bands.
// SUSB: us_state_naics_detailedsizes_2022.xlsx, US totals, employment column.
// Split 200–299 employment equally at 250. For 5,000+ use the US totals in
// us_naicssector_large_emplsize_2022.xlsx. ABS rates for both 10k+ bands match.
const robotReachBySize = [
  // employees in size class, fraction of firms using production robots
  [6_295_615, 0.008],    // 1–4
  [6_810_300, 0.013],    // 5–9
  [8_844_269, 0.017],    // 10–19
  [12_826_438, 0.022],   // 20–49
  [9_150_263, 0.038],    // 50–99
  [10_544_234, 0.055],   // 100–249
  [7_779_437, 0.093],    // 250–499
  [7_201_323, 0.110],    // 500–999
  [16_986_400, 0.132],   // 1,000–4,999
  [7_786_231, 0.206],    // 5,000–9,999
  [41_523_897, 0.215],   // 10,000+
] as const;
const robotWorkerShare = robotReachBySize.reduce((n, [workers, using]) => n + workers * using, 0)
  / robotReachBySize.reduce((n, [workers]) => n + workers, 0);

function odds(share: number, ceiling = 1) {
  return share / (ceiling - share);
}

// All ceilings, affordability curves, robot diffusion speed and future price
// changes are scenario assumptions. Neither census survey measures task hours.
const digital = {
  // BTOS response estimates Q7: cycles 202524 and 202624. Both ask about
  // any business function. The technology label changed in October 2026.
  firms: 0.246,
  ceiling: 0.95,
  logGrowth: Math.log(odds(0.246, 0.95) / odds(0.173, 0.95)),
  // CES-WP-26-25: 18% of firms, covering 32% of employment (Nov–Jan).
  reachMultiplier: odds(0.32) / odds(0.18),
  affordable: 0.20,
};
const physical = {
  // Carry the older ABS level forward as a conservative proxy for 2026.
  // 22.7% answered "don't know". A robot installation is not a firm.
  firms: 0.013,
  ceiling: 0.50,
  logGrowth: Math.log(1.10),
  reachMultiplier: odds(robotWorkerShare) / odds(0.013),
  affordable: 0.08,
};

type TechnicalPoint = { year: number; digital: number; physical: number };

function channel(config: typeof digital, decline: number, years: number, initialCapability: number) {
  const annualRollout = -Math.expm1(-1 / years);
  let firms = config.firms;
  let deployed = 0;
  let lastCapability = initialCapability;
  let price = 1;
  return (capability: number, t: number) => {
    if (t > 0) {
      // A firm considers the prior year's technology. Assume equal fixed
      // and variable setup costs initially. The fixed half persists. The
      // log-odds growth rate scales with the square root of relative value
      // delivered per setup dollar and per year of implementation time.
      const relativeCapability = initialCapability > 0 ? lastCapability / initialCapability : 1;
      const setup = (1 + price) / 2;
      const speed = Math.sqrt(relativeCapability / setup * (3 / years));
      const nextOdds = odds(firms, config.ceiling) * Math.exp(config.logGrowth * speed);
      firms = config.ceiling / (1 + 1 / nextOdds);
      price *= 1 - decline / 100;
    }
    // Preserve the size advantage in odds, not percentage points. Reach is
    // a proxy for candidate hours at adopters, not a measure of worker usage.
    const workerOdds = odds(firms) * config.reachMultiplier;
    const reach = workerOdds / (1 + workerOdds);
    // Of feasible work at adopters, assume the fraction priced OUT falls
    // proportionally with running costs at fixed capability.
    const affordable = 1 - price * (1 - config.affordable);
    const target = capability * reach * affordable;
    // Roll out actual work, not a ratio, so a new technical breakthrough
    // doesn't instantly deploy the same fraction of newly feasible hours.
    deployed = t === 0 ? target : Math.min(target, deployed + annualRollout * (target - deployed));
    lastCapability = capability;
    return { firms, reach, use: capability > 0 ? deployed / capability : 0, cost: 100 * price };
  };
}

export function adoption(points: readonly TechnicalPoint[], input: AdoptionInputs): AdoptionPoint[] {
  const { softwareCostDecline, robotCostDecline, rolloutYears } = input;
  if (![softwareCostDecline, robotCostDecline].every(d => d >= 0 && d <= 100)
      || !Number.isFinite(rolloutYears) || rolloutYears <= 0) {
    throw new RangeError("Cost decline must be 0–100% and rollout time must be positive.");
  }
  if (!points.length) return [];
  const software = channel(digital, softwareCostDecline, rolloutYears, points[0].digital);
  const robots = channel(physical, robotCostDecline, rolloutYears, points[0].physical);
  return points.map((point, t) => {
    if (point.year !== 2026 + t || ![point.digital, point.physical].every(v => v >= 0 && v <= 1)) {
      throw new RangeError("Expected annual capability fractions starting in 2026.");
    }
    const d = software(point.digital, t);
    const p = robots(point.physical, t);
    return {
      year: point.year, digitalFirms: d.firms, physicalFirms: p.firms,
      digitalReach: d.reach, physicalReach: p.reach, digitalUse: d.use, physicalUse: p.use,
      softwareCost: d.cost, robotCost: p.cost,
    };
  });
}
