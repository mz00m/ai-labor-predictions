type Occupation = { category: string; jobs: number; archetype: string };

// Match the county model's national employment weights. A county's published
// group count is rounded, so dividing by it could give a share above 100%.
export function nationalGroupShares(jobs: Occupation[]): Record<string, number> {
  const groups = new Map<string, { total: number; flagged: number }>();
  for (const job of jobs) {
    if (!Number.isFinite(job.jobs) || job.jobs <= 0) continue;
    const group = groups.get(job.category) ?? { total: 0, flagged: 0 };
    group.total += job.jobs;
    if (job.archetype === "automation-risk") group.flagged += job.jobs;
    groups.set(job.category, group);
  }
  return Object.fromEntries(
    Array.from(groups, ([category, group]) => [category, group.flagged / group.total]),
  );
}

export function countyDetailUrl(fips: string | null): string | null {
  return fips && /^\d{5}$/.test(fips)
    ? `/data/county-jobs/${fips.slice(0, 2)}.json`
    : null;
}

// Compare like with like. State and metro data count jobs at workplaces.
// Include the 50 states and D.C. in the U.S. benchmark, excluding Puerto Rico.
export function nationalResidentShare(rows: {
  stateFips: string; totalEmployment: number; archetypeMix: Record<string, number>;
}[]) {
  let residents = 0;
  let flagged = 0;
  for (const row of rows) {
    if (row.stateFips === "72") continue;
    residents += row.totalEmployment;
    flagged += row.totalEmployment * row.archetypeMix["automation-risk"];
  }
  if (!residents) throw new Error("Missing national resident counts");
  return flagged / residents;
}

export type AlternativeModel = Pick<typeof import("../../data/risk/county-comparison.json"),
  "sourceSha256" | "groups" | "sourceUrl" | "licenseUrl" | "usShare" | "attribution"> & {
  countyShares: Record<string, number>;
};

// Recombine display groups that share a Census count before comparing the
// two models. In particular, the benchmark has no separate IT/math rates.
export function largestModelDifference(
  local: { slug: string; employment: number; automationJobs: number }[],
  alternative: Pick<AlternativeModel["groups"][number], "categories" | "label" | "share">[],
) {
  const bySlug = new Map(local.map(group => [group.slug, group]));
  const differences = alternative.map(({ categories, label, share }) => {
    let people = 0;
    let flagged = 0;
    for (const category of categories) {
      const row = bySlug.get(category);
      if (!row) continue;
      people += row.employment;
      flagged += row.automationJobs;
    }
    return {
      label, people, primary: people ? flagged / people : 0, alternative: share,
      difference: Math.abs(flagged - people * share),
    };
  });
  return differences.filter(row => row.people > 0 && row.difference >= 1)
    .sort((a, b) => b.difference - a.difference)[0];
}
