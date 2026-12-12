// Capability first. No wages, firm counts, deployment rates or employment
// projections enter this module. All scenarios share the same starting point.
export type CapabilityInputs = {
  digitalMonths: number;  // initial doubling time of the software benchmark horizon
  physicalMonths: number; // initial half-life of the purpose-built-only skill gap
  slowdownYears: number;  // time until both growth rates fall by half
};

export type CapabilityPoint = {
  year: number;
  digital: number;       // fraction of candidate digital hours in technical reach
  physical: number;      // fraction of candidate physical hours in technical reach
  digitalHours: number;  // human-expert difficulty at 80% predicted benchmark success
  physicalIndex: number; // inverse fraction of the purpose-built gap left, 2026 = 1
};

// METR TH1.1, CC BY 4.0, last updated September 8, 2026.
// https://metr.org/time-horizons/ • https://metr.org/assets/benchmark_results_1_1.yaml
// Keep the historical growth observation (50%) distinct from the more
// demanding 80% difficulty anchor. The fit excludes p50 estimates above 16h.
// The April preview is held fixed as a public reference for the 2026 baseline,
// not a measurement of every system as of December or time spent unattended.
export const softwareEvidence = {
  url: "https://metr.org/time-horizons/",
  dataUrl: "https://metr.org/assets/benchmark_results_1_1.yaml",
  model: "Claude Mythos Preview",
  release: "2026-04-07",
  p80Minutes: 185.911829,
  p80IntervalMinutes: [97.30292, 398.514614],
  p50DoublingDaysFrom2023: 128.744,
  p50DoublingDaysStitched: 187.778,
} as const;

// Anthropic, September 30, 2026, AI-assisted ratings by time spent on
// physical tasks. This transfers the E2 + E3 split to a representative basket.
// E1 requires purpose-built surroundings, E0 was beyond the rated technology.
// Neither ratings nor projections imply audited safety or commercial use.
export const robotEvidence = {
  url: "https://www.anthropic.com/research/what-work-can-robots-do",
  structuredWorkplaces: 0.22,
  unstructuredWorkplaces: 0.02,
  dedicatedOnly: 0.50,
  beyondReach: 0.26,
} as const;

// Scenario assumptions. Software speeds span a slowdown, a rate near the
// longer historical trend, and the faster recent trend. Robot gap half-lives
// are scenarios, not trends inferred from sales or from software progress.
export const capabilityPresets: Record<"slow" | "central" | "fast", CapabilityInputs> = {
  slow:    { digitalMonths: 18, physicalMonths: 180, slowdownYears: 4 },
  central: { digitalMonths: 7,  physicalMonths: 54,  slowdownYears: 8 },
  fast:    { digitalMonths: 4,  physicalMonths: 18,  slowdownYears: 16 },
};

// A fixed, illustrative distribution of benchmark-equivalent difficulty by
// candidate hour. Within a band the median is K and the CDF is H / (H + K).
// These are judgments about how benchmark gains transfer to workplace tasks.
// They are not measured time-use shares, or a probability of losing a job.
export const difficultyBands = [
  { weight: 0.25, medianHours: 1 },
  { weight: 0.35, medianHours: 8 },
  { weight: 0.25, medianHours: 40 },
  { weight: 0.15, medianHours: 160 },
] as const;

// METR warns against interpreting estimates above 16 hours on its suite.
// Stop crediting further gains after eight 40-hour weeks of modeled task
// difficulty. This cap limits extrapolation, not innovation.
export const horizonCeiling = 320;
const baseHours = softwareEvidence.p80Minutes / 60;
const maxDoublings = Math.log2(horizonCeiling / baseHours);

/**
 * Annual snapshots for a fixed basket of work. The instantaneous progress
 * rate at elapsed year t is the starting rate times 2^(-t/slowdownYears).
 * Integrating the rate avoids time-step artifacts and allows fast early gains
 * without carrying a constant exponential trend twenty years into the future.
 */
export function capabilities(input: CapabilityInputs): CapabilityPoint[] {
  const { digitalMonths, physicalMonths, slowdownYears } = input;
  for (const value of [digitalMonths, physicalMonths, slowdownYears]) {
    if (!Number.isFinite(value) || value <= 0) {
      throw new RangeError("Capability intervals must be positive finite numbers.");
    }
  }
  const decay = Math.LN2 / slowdownYears;
  return Array.from({ length: 21 }, (_, t) => {
    const effectiveMonths = 12 * -Math.expm1(-decay * t) / decay;
    const digitalDoublings = effectiveMonths / digitalMonths;
    const digitalHours = digitalDoublings >= maxDoublings
      ? horizonCeiling
      : baseHours * 2 ** digitalDoublings;
    const digital = difficultyBands.reduce((sum, { weight, medianHours }) =>
      sum + weight * digitalHours / (digitalHours + medianHours), 0);

    // Closing the gap for tasks no robot could do in 2026 is assumed to take
    // three times as long as moving an existing skill out of a dedicated cell.
    const gapHalvings = effectiveMonths / physicalMonths;
    const r = robotEvidence;
    const physical = r.structuredWorkplaces + r.unstructuredWorkplaces
      + r.dedicatedOnly * (1 - 2 ** -gapHalvings)
      + r.beyondReach * (1 - 2 ** (-gapHalvings / 3));

    return { year: 2026 + t, digital, physical, digitalHours, physicalIndex: 2 ** gapHalvings };
  });
}
