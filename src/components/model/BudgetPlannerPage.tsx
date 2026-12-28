"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import btosData from "@/data/btos-sectors.json";
import RegionalScenarioNote from "@/components/model/RegionalScenarioNote";
import RegionCombobox from "@/components/model/RegionCombobox";
import ModelToolsNav from "@/components/model/ModelToolsNav";
import regionsData from "@/data/regions.json";
import policiesData from "@/data/policies.json";
import {
  Sector,
  Knobs,
  DEFAULT_KNOBS,
  Region,
  ModelPolicy,
  optimizeBudgetPortfolio,
  computeSector,
  regionalAggregate,
  generateStateWioaPolicy,
} from "@/lib/composite-model";

const sectors = btosData.sectors as Sector[];
const regions = regionsData.regions as Region[];
const staticCatalog = policiesData.policies as unknown as ModelPolicy[];

const SCENARIOS: Record<string, { name: string; tagline: string; knobs: Knobs }> = {
  status_quo: {
    name: "Slow rollout",
    tagline: "Slow AI gains · More barriers",
    knobs: {
      ...DEFAULT_KNOBS,
      capabilityDoublingMonths: 14,
      trustMultiplier: 0.7,
      regSchemaMultiplier: 1.4,
      downtimeSensitivity: 1.3,
      stateRegMultiplier: 1.4,
      computeCostDeclineRate: 0.08,
      securityOverheadMultiplier: 1.3,
    },
  },
  steady: {
    name: "Steady rollout",
    tagline: "Slow AI gains · Few barriers",
    knobs: { ...DEFAULT_KNOBS, capabilityDoublingMonths: 14, trustMultiplier: 1.1, regSchemaMultiplier: 0.7 },
  },
  overhang: {
    name: "AI outpaces employers",
    tagline: "Fast AI gains · More barriers",
    knobs: {
      ...DEFAULT_KNOBS,
      capabilityDoublingMonths: 4,
      trustMultiplier: 0.7,
      regSchemaMultiplier: 1.5,
      downtimeSensitivity: 1.4,
      stateRegMultiplier: 1.5,
      securityOverheadMultiplier: 1.4,
    },
  },
  rapid: {
    name: "Fast rollout",
    tagline: "Fast AI gains · Few barriers",
    knobs: {
      ...DEFAULT_KNOBS,
      capabilityDoublingMonths: 4,
      trustMultiplier: 1.3,
      regSchemaMultiplier: 0.6,
      stateRegMultiplier: 0.6,
      computeCostDeclineRate: 0.30,
      securityOverheadMultiplier: 0.7,
    },
  },
};

// Only AI use and Barriers to AI use are realistically policy-movable.
// Capability is set by the AI frontier; Customer demand by market structure.
const FRAMEWORK_LABELS = {
  adoption: { label: "AI use", color: "#0f766e", num: 1, movable: true },
  capability: { label: "AI capabilities", color: "#c89531", num: 2, movable: false },
  demand: { label: "Customer demand", color: "#5b7faf", num: 3, movable: false },
  friction: { label: "Barriers to AI use", color: "#7a7e8b", num: 4, movable: true },
};

function formatJobs(n: number, signed = false): string {
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  const abs = Math.abs(n);
  let core: string;
  if (abs >= 1_000_000) core = `${(abs / 1_000_000).toFixed(2)}M`;
  else if (abs >= 1_000) core = `${(abs / 1_000).toFixed(1)}K`;
  else core = `${Math.round(abs)}`;
  return signed ? `${sign}${core}` : core;
}

export default function BudgetPlannerPage() {
  const [regionId, setRegionId] = useState<string>("pittsburgh");
  const [scenarioId, setScenarioId] = useState<keyof typeof SCENARIOS>("steady");
  const [budgetMillions, setBudgetMillions] = useState<number>(10);

  const region = regions.find((r) => r.id === regionId)!;
  const knobs = SCENARIOS[scenarioId].knobs;

  // Catalog = static policies + dynamic state WIOA plan for selected region
  const fullCatalog = useMemo<ModelPolicy[]>(
    () => [...staticCatalog, generateStateWioaPolicy(region)],
    [region]
  );

  const recommendation = useMemo(
    () => optimizeBudgetPortfolio(sectors, knobs, region, fullCatalog, budgetMillions),
    [knobs, region, budgetMillions, fullCatalog]
  );

  // Sensitivity: half-budget and double-budget comparisons
  const halfBudgetRec = useMemo(
    () => optimizeBudgetPortfolio(sectors, knobs, region, fullCatalog, budgetMillions * 0.5),
    [knobs, region, budgetMillions, fullCatalog]
  );
  const doubleBudgetRec = useMemo(
    () => optimizeBudgetPortfolio(sectors, knobs, region, fullCatalog, budgetMillions * 2),
    [knobs, region, budgetMillions, fullCatalog]
  );

  return (
    <div className="max-w-[1100px] mx-auto">
      <ModelToolsNav active="/model/budget" />
      {/* Header */}
      <header className="mb-8">
        <h1 className="publication-title mb-2">Plan a workforce budget</h1>
        <p className="publication-deck">Choose a region and a budget. See one way to fund local job programs.</p>
      </header>

      {/* Step 1 — Region */}
      <Step number={1} title="Pick a region">
        <RegionCombobox regions={regions} regionId={regionId} setRegionId={setRegionId} />
        <p className="text-sm text-[var(--muted)] mt-2 leading-[1.6]">
          <strong className="text-[var(--foreground)]">{region.name}.</strong>{" "}
          {region.concentrationNote}
        </p>
        <RegionalScenarioNote region={region} />
      </Step>

      {/* Step 2 — Scenario (2×2 layout matching /model) */}
      <Step number={2} title="Pick a scenario">
        <p className="text-sm text-[var(--muted)] mb-3">
          Estimated job change in {region.name} after {knobs.horizonYears} years without a new policy.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-[120px_1fr_1fr] gap-2 items-stretch">
          <div className="hidden md:block" />
          <div className="hidden md:flex items-end justify-center text-[10px] uppercase tracking-[0.15em] text-[var(--muted)] pb-1">
            ← More barriers
          </div>
          <div className="hidden md:flex items-end justify-center text-[10px] uppercase tracking-[0.15em] text-[var(--muted)] pb-1">
            Fewer barriers →
          </div>

          <div className="hidden md:flex items-center text-[10px] uppercase tracking-[0.15em] text-[var(--muted)] text-right justify-end pr-2 leading-tight">
            Fast AI gains
          </div>
          <ScenarioCard id="overhang" scenarioId={scenarioId} setScenarioId={setScenarioId} accent="#c89531" region={region} />
          <ScenarioCard id="rapid" scenarioId={scenarioId} setScenarioId={setScenarioId} accent="#3a8a4f" region={region} />

          <div className="hidden md:flex items-center text-[10px] uppercase tracking-[0.15em] text-[var(--muted)] text-right justify-end pr-2 leading-tight">
            Slow AI gains
          </div>
          <ScenarioCard id="status_quo" scenarioId={scenarioId} setScenarioId={setScenarioId} accent="#7a7e8b" region={region} />
          <ScenarioCard id="steady" scenarioId={scenarioId} setScenarioId={setScenarioId} accent="#5b7faf" region={region} />
        </div>
      </Step>

      {/* Step 3 — Budget */}
      <Step number={3} title="Set the budget">
        <div className="bg-card border border-card rounded-lg p-5">
          <div className="flex items-baseline justify-between mb-3">
            <label htmlFor="program-budget" className="text-sm text-[var(--foreground)]">
              Total funding over the life of the programs
            </label>
            <span className="text-3xl font-bold text-[var(--foreground)] tabular-nums">
              ${budgetMillions}M
            </span>
          </div>
          <input
            id="program-budget"
            type="range"
            aria-valuetext={String(budgetMillions) + " million dollars"}
            min={1}
            max={500}
            step={1}
            value={budgetMillions}
            onChange={(e) => setBudgetMillions(parseInt(e.target.value, 10))}
            className="w-full accent-[var(--accent-text)] cursor-pointer"
          />
          <div className="flex justify-between text-xs text-[var(--muted)] mt-1 tabular-nums">
            <span>$1M</span>
            <span>$50M</span>
            <span>$250M</span>
            <span>$500M</span>
          </div>
          <div className="mt-3 flex gap-2 flex-wrap">
            {[2, 10, 25, 50, 100, 250].map((v) => (
              <button
                key={v}
                onClick={() => setBudgetMillions(v)}
                className={`text-xs px-2 py-1 rounded border ${
                  budgetMillions === v
                    ? "bg-[var(--accent-text)] text-white border-[var(--accent-text)]"
                    : "bg-[var(--background)] border-card text-[var(--muted)] hover:border-[var(--foreground)]"
                }`}
              >
                ${v}M
              </button>
            ))}
          </div>
        </div>
      </Step>

      {/* Recommendation report */}
      <div className="mt-10 bg-card border border-card rounded-lg p-6 sm:p-8">
        <div className="flex items-baseline justify-between mb-1 flex-wrap gap-2">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
            Illustrative portfolio — {region.name}
          </p>
          <p className="text-xs text-[var(--muted)]">
            Budget <strong className="text-[var(--foreground)]">${budgetMillions}M</strong>
            {" · "}Scenario: <strong className="text-[var(--foreground)]">{SCENARIOS[scenarioId].name}</strong>
            {" · "}Horizon: {knobs.horizonYears}yr
          </p>
        </div>
        <h2 className="text-2xl font-bold text-[var(--foreground)] mb-3 leading-tight">
          Allocate {Math.round((recommendation.spentMillions / budgetMillions) * 100)}% across {recommendation.selected.length} {recommendation.selected.length === 1 ? "policy" : "policies"} for{" "}
          <span style={{ color: recommendation.portfolioJobsDelta >= 0 ? "#3a8a4f" : "#d4493a" }}>
            {formatJobs(recommendation.portfolioJobsDelta, true)} jobs
          </span>
        </h2>

        {/* Verdict */}
        <BudgetVerdict
          recommendation={recommendation}
          budgetMillions={budgetMillions}
          regionName={region.name}
          regionEmploymentK={region.totalEmploymentK}
        />

        {/* A — Allocation */}
        <ReportSection
          heading="Portfolio allocation"
          subhead="The model picks one policy at a time. It favors programs that meet different needs."
        >
          {recommendation.selected.length === 0 ? (
            <p className="text-sm text-[var(--muted)] italic">
              No program fit this budget and scenario. Try a different amount.
            </p>
          ) : (
            <div className="space-y-3">
              {recommendation.selected.map((sel) => (
                <AllocationRow
                  key={sel.policy.id}
                  selection={sel}
                  totalBudget={budgetMillions}
                />
              ))}
              {recommendation.unspentMillions > 0.5 && (
                <div className="text-xs text-[var(--muted)] italic px-3 py-2 bg-[var(--background)] rounded">
                  <strong className="text-[var(--foreground)]">
                    ${recommendation.unspentMillions.toFixed(1)}M unspent
                  </strong>{" "}
                  · See skipped policies below.
                </div>
              )}
            </div>
          )}
        </ReportSection>

        {/* B — Impact */}
        <ReportSection
          heading="What difference could the funding make?"
          subhead={`Estimated change in ${region.name} compared with no new funding.`}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <BigStat
              label="Difference in jobs"
              value={formatJobs(recommendation.portfolioJobsDelta, true)}
              sub="vs no-policy baseline"
              color={recommendation.portfolioJobsDelta >= 0 ? "#3a8a4f" : "#d4493a"}
            />
            <BigStat
              label="% of regional employment"
              value={
                region.totalEmploymentK > 0
                  ? `${recommendation.portfolioJobsDelta >= 0 ? "+" : ""}${(
                      (recommendation.portfolioJobsDelta / (region.totalEmploymentK * 1000)) *
                      100
                    ).toFixed(2)}%`
                  : "—"
              }
              sub={`of ${region.totalEmploymentK.toLocaleString()}K total jobs`}
              color={recommendation.portfolioJobsDelta >= 0 ? "#3a8a4f" : "#d4493a"}
            />
            <BigStat
              label="Planned spending"
              value={`$${recommendation.spentMillions.toFixed(0)}M`}
              sub={
                recommendation.unspentMillions > 0.5
                  ? `$${recommendation.unspentMillions.toFixed(0)}M unspent`
                  : `of $${budgetMillions}M`
              }
              color="#7a7e8b"
            />
          </div>
          <p className="text-xs text-[var(--muted)] mt-3 italic leading-[1.6]">
            Estimated spending per job gained or lost · $
            {Math.abs(recommendation.portfolioJobsDelta) > 0
              ? (
                  (recommendation.spentMillions * 1_000_000) /
                  Math.abs(recommendation.portfolioJobsDelta)
                ).toFixed(0)
              : "—"}
            . This uses the difference between scenarios.
          </p>
        </ReportSection>

        {/* C — Workforce impact aggregated */}
        <ReportSection
          heading="Workforce impact across the portfolio"
          subhead="Who each program aims to help and how."
        >
          {recommendation.selected.length === 0 ? (
            <p className="text-sm text-[var(--muted)] italic">
              No policies selected at this budget level.
            </p>
          ) : (
            <>
              {/* Populations served */}
              <div className="mb-4">
                <p className="text-xs uppercase tracking-wider text-[var(--muted)] mb-2">
                  Populations served
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(
                    new Set(
                      recommendation.selected.flatMap((s) => s.policy.targetPopulations ?? [])
                    )
                  ).map((pop) => (
                    <span
                      key={pop}
                      className="text-xs px-2 py-1 rounded bg-[var(--background)] border border-divider text-[var(--foreground)]"
                    >
                      {pop}
                    </span>
                  ))}
                </div>
              </div>

              {/* Concrete workforce mechanisms — surface up to 6 across portfolio */}
              <div className="mb-4">
                <p className="text-xs uppercase tracking-wider text-[var(--muted)] mb-2">
                  What this portfolio does for workers
                </p>
                <ul className="space-y-1.5 text-sm text-[var(--muted)] leading-[1.6] list-disc ml-5">
                  {recommendation.selected
                    .flatMap((s) =>
                      (s.policy.workforceImpacts ?? []).map((imp) => ({
                        policy: s.policy.name,
                        impact: imp,
                      }))
                    )
                    .slice(0, 6)
                    .map((row, i) => (
                      <li key={i}>
                        {row.impact}{" "}
                        <span className="text-[10px] text-[var(--muted)] italic">
                          ({row.policy})
                        </span>
                      </li>
                    ))}
                </ul>
              </div>

              {/* Sectoral focus across portfolio */}
              <div className="mb-5">
                <p className="text-xs uppercase tracking-wider text-[var(--muted)] mb-2">
                  Sectoral concentration in {region.name}
                </p>
                <p className="text-sm text-[var(--muted)] leading-[1.6]">
                  {(() => {
                    const targetSet = new Set<string>();
                    let crossSectorCount = 0;
                    recommendation.selected.forEach((s) => {
                      if (s.policy.targetSectors) {
                        s.policy.targetSectors.forEach((n) => targetSet.add(n));
                      } else {
                        crossSectorCount++;
                      }
                    });
                    const targets = Array.from(targetSet)
                      .map((n) => sectors.find((s) => s.naics === n)?.name ?? n)
                      .join(", ");
                    return `${crossSectorCount > 0 ? `${crossSectorCount} cross-sector ${crossSectorCount === 1 ? "policy" : "policies"}` : ""}${crossSectorCount > 0 && targets ? "; " : ""}${targets ? `sector-specific lift in ${targets}` : ""}.`;
                  })()}
                </p>
              </div>

              {/* Secondary: model dimensions moved */}
              <div className="pt-4 border-t border-divider">
                <p className="text-xs uppercase tracking-wider text-[var(--muted)] mb-2">
                  What the policies change
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {(["adoption", "friction"] as const).map((cat) => {
                    const meta = FRAMEWORK_LABELS[cat];
                    const covered = recommendation.categoriesCovered.includes(cat);
                    return (
                      <span
                        key={cat}
                        className="text-[11px] px-2 py-1 rounded font-medium"
                        style={{
                          background: covered ? `${meta.color}20` : "transparent",
                          color: covered ? meta.color : "var(--muted)",
                          border: covered ? `1px solid ${meta.color}40` : "1px solid var(--divider)",
                        }}
                      >
                        {covered ? "✓" : "○"} {meta.label}
                      </span>
                    );
                  })}
                  <span className="text-[11px] text-[var(--muted)] italic ml-1">
                    Policies leave AI capabilities and customer demand unchanged in this model.
                  </span>
                </div>
              </div>
            </>
          )}
        </ReportSection>

        {/* D — Budget sensitivity */}
        <ReportSection
          heading="Budget sensitivity"
          subhead="Try half or twice the current budget."
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <BudgetSensitivityCard
              label="Half budget"
              budget={budgetMillions * 0.5}
              rec={halfBudgetRec}
              vsBaseline={recommendation.portfolioJobsDelta}
            />
            <BudgetSensitivityCard
              label="Current budget"
              budget={budgetMillions}
              rec={recommendation}
              vsBaseline={recommendation.portfolioJobsDelta}
              current
            />
            <BudgetSensitivityCard
              label="Double budget"
              budget={budgetMillions * 2}
              rec={doubleBudgetRec}
              vsBaseline={recommendation.portfolioJobsDelta}
            />
          </div>
          <p className="text-xs text-[var(--muted)] mt-3 leading-[1.6]">
            Estimated change in jobs per extra $1 million ·
            ~{(
              ((doubleBudgetRec.portfolioJobsDelta - recommendation.portfolioJobsDelta) /
                (budgetMillions))
            ).toFixed(0)}{" "}
            when you double the budget.
          </p>
        </ReportSection>

        {/* E — Skipped */}
        {recommendation.skipped.length > 0 && (
          <ReportSection
            heading="Skipped policies"
            subhead="Why the model left these programs out."
          >
            <div className="space-y-2">
              {recommendation.skipped.map((s) => (
                <div
                  key={s.policy.id}
                  className="rounded-lg px-3 py-2 bg-[var(--background)] border border-divider flex items-baseline justify-between gap-3 flex-wrap"
                >
                  <span className="text-sm text-[var(--foreground)]">
                    {s.policy.name}
                  </span>
                  <span className="text-xs text-[var(--muted)] italic">
                    {s.reason}
                  </span>
                </div>
              ))}
            </div>
          </ReportSection>
        )}

        {/* F — Honesty */}
        <ReportSection
          heading="How the model chooses programs"
          subhead=""
        >
          <ul className="text-sm text-[var(--muted)] leading-[1.65] list-disc ml-5 space-y-1.5">
            <li>The model assumes half the funding gives half the benefit.</li>
            <li>It picks one program at a time and can miss a better mix.</li>
            <li>Your region may have other programs worth considering.</li>
          </ul>
        </ReportSection>

        <div className="mt-8 pt-5 border-t border-divider flex items-center justify-between flex-wrap gap-3">
          <p className="text-xs text-[var(--muted)] italic">
            Generated by jobsdata.ai composite displacement model · Catalog
            policies sourced from workforce-program literature
          </p>
          <div className="flex gap-3 text-xs">
            <Link href="/model/policy" className="text-[var(--accent-text)] hover:underline">
              ↗ Diagnose a single policy
            </Link>
            <Link href="/model" className="text-[var(--accent-text)] hover:underline">
              ↗ Adjust model assumptions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Components
// ────────────────────────────────────────────────────────────────────

function BudgetVerdict({
  recommendation,
  budgetMillions,
  regionName,
  regionEmploymentK,
}: {
  recommendation: ReturnType<typeof optimizeBudgetPortfolio>;
  budgetMillions: number;
  regionName: string;
  regionEmploymentK: number;
}) {
  const jobs = recommendation.portfolioJobsDelta;
  const positive = jobs > 500;
  const meaningful = Math.abs(jobs) > 500;
  const uncoveredCats = 2 - recommendation.categoriesCovered.length;
  const unspentShare =
    budgetMillions > 0 ? recommendation.unspentMillions / budgetMillions : 0;
  const jobsAsPctOfRegion =
    regionEmploymentK > 0 ? (jobs / (regionEmploymentK * 1000)) * 100 : 0;
  const portfolioAdvantage =
    recommendation.bestSingleJobsDelta > 0
      ? (jobs - recommendation.bestSingleJobsDelta) / recommendation.bestSingleJobsDelta
      : 0;
  const costPerJob =
    Math.abs(jobs) > 0 ? (recommendation.spentMillions * 1_000_000) / Math.abs(jobs) : 0;

  let verdict: string;
  let tone: "positive" | "caution" | "neutral";

  if (unspentShare > 0.3) {
    // The catalog couldn't productively absorb the budget — flag the budget-vs-catalog mismatch
    verdict = `The plan uses $${recommendation.spentMillions.toFixed(0)}M of $${budgetMillions}M. The model estimates a change of ${formatJobs(jobs,true)} jobs in ${regionName}.`;
    tone = "caution";
  } else if (!meaningful) {
    // Spent the budget but moved few jobs — region or scenario is the constraint
    verdict = `With $${recommendation.spentMillions.toFixed(0)}M in funding, employment in ${regionName} changes by ${jobsAsPctOfRegion.toFixed(2)}% in this scenario.`;
    tone = "neutral";
  } else if (positive && uncoveredCats === 0 && portfolioAdvantage > 0.1) {
    verdict = `The model estimates ${formatJobs(jobs)} more jobs in ${regionName}. That’s ${(portfolioAdvantage * 100).toFixed(0)}% more than the best single program.`;
    tone = "positive";
  } else if (positive && uncoveredCats === 0) {
    verdict = `The model estimates ${formatJobs(jobs)} more jobs in ${regionName}, about $${costPerJob.toFixed(0)} per job.`;
    tone = "positive";
  } else if (positive && uncoveredCats > 0) {
    verdict = `The model estimates ${formatJobs(jobs)} more jobs in ${regionName} (${jobsAsPctOfRegion.toFixed(2)}%).`;
    tone = "caution";
  } else {
    verdict = `At $${budgetMillions}M, the model found no net gain in jobs for ${regionName}.`;
    tone = "caution";
  }

  const color = tone === "positive" ? "#3a8a4f" : tone === "caution" ? "#a36e1e" : "#7a7e8b";
  const bg = tone === "positive" ? "#3a8a4f10" : tone === "caution" ? "#a36e1e10" : "#7a7e8b10";

  return (
    <div className="rounded-lg p-5 mb-6 border-l-4" style={{ borderColor: color, background: bg }}>
      <p className="text-[10px] uppercase tracking-[0.18em] font-semibold mb-1.5" style={{ color }}>
        Model estimate
      </p>
      <p className="text-base sm:text-lg text-[var(--foreground)] leading-[1.55] font-medium">
        {verdict}
      </p>
    </div>
  );
}

function ScenarioCard({
  id,
  scenarioId,
  setScenarioId,
  accent,
  region,
}: {
  id: keyof typeof SCENARIOS;
  scenarioId: keyof typeof SCENARIOS;
  setScenarioId: (id: keyof typeof SCENARIOS) => void;
  accent: string;
  region: Region;
}) {
  const s = SCENARIOS[id];
  const active = scenarioId === id;
  const preview = sectors.map((sec) => computeSector(sec, s.knobs));
  const previewAgg = regionalAggregate(preview, region);
  const previewJobs = previewAgg.totalJobsImpacted;
  return (
    <button
      onClick={() => setScenarioId(id)}
      className={`text-left bg-card border-2 rounded-lg p-3.5 transition-all hover:border-[var(--foreground)] ${active ? "border-[var(--foreground)] shadow-sm" : "border-card"}`}
      style={active ? { boxShadow: `0 0 0 2px ${accent}33` } : {}}
    >
      <div className="flex items-start justify-between mb-1">
        <p className="text-sm font-semibold text-[var(--foreground)] leading-tight">
          {s.name}
        </p>
        <span className="inline-block w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: accent }} />
      </div>
      <p className="text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1.5">
        {s.tagline}
      </p>
      <p
        className="text-base font-bold tabular-nums"
        style={{ color: previewJobs >= 0 ? "#3a8a4f" : "#d4493a" }}
      >
        {formatJobs(previewJobs, true)} jobs
      </p>
    </button>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <div className="flex items-baseline gap-2.5 mb-3">
        <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--muted)] tabular-nums font-medium">
          0{number}
        </span>
        <h2 className="text-base font-semibold text-[var(--foreground)]">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function ReportSection({
  heading,
  subhead,
  children,
}: {
  heading: string;
  subhead: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-7 pb-6 border-b border-divider last:border-0 last:pb-0 last:mb-0">
      <h3 className="text-base font-semibold text-[var(--foreground)] mb-1">{heading}</h3>
      {subhead && <p className="text-sm text-[var(--muted)] leading-[1.5] mb-4">{subhead}</p>}
      {children}
    </div>
  );
}

function BigStat({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub?: string;
  color: string;
}) {
  return (
    <div className="bg-[var(--background)] rounded-lg p-3 border border-divider">
      <p className="text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1">{label}</p>
      <p className="text-xl font-bold tabular-nums" style={{ color }}>
        {value}
      </p>
      {sub && <p className="text-[11px] text-[var(--muted)] mt-0.5">{sub}</p>}
    </div>
  );
}

function AllocationRow({
  selection,
  totalBudget,
}: {
  selection: {
    policy: ModelPolicy;
    allocationMillions: number;
    scale: number;
    standaloneJobsDelta: number;
  };
  totalBudget: number;
}) {
  const widthPct = (selection.allocationMillions / totalBudget) * 100;
  return (
    <div className="bg-[var(--background)] rounded-lg p-3 border border-divider">
      <div className="flex items-baseline justify-between gap-3 mb-1.5 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-semibold text-[var(--foreground)] truncate">
            {selection.policy.name}
          </span>
          {selection.scale < 0.99 && (
            <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-[#a36e1e15] text-[#a36e1e] rounded">
              {(selection.scale * 100).toFixed(0)}% scale
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-3 text-xs">
          <span className="font-medium text-[var(--foreground)] tabular-nums">
            ${selection.allocationMillions.toFixed(1)}M
          </span>
          <span className="tabular-nums text-[#3a8a4f]">
            {formatJobs(selection.standaloneJobsDelta, true)} jobs (standalone)
          </span>
        </div>
      </div>
      <div className="h-2 bg-card rounded overflow-hidden">
        <div
          className="h-full bg-[var(--accent-text)] rounded"
          style={{ width: `${widthPct}%` }}
        />
      </div>
      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
        {(selection.policy.targetPopulations ?? []).slice(0, 3).map((pop) => (
          <span
            key={pop}
            className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--background)] text-[var(--muted)]"
          >
            {pop}
          </span>
        ))}
      </div>
      <p className="text-[10px] text-[var(--muted)] mt-1.5 leading-[1.5]">
        {selection.policy.tagline}
      </p>
    </div>
  );
}

function BudgetSensitivityCard({
  label,
  budget,
  rec,
  vsBaseline,
  current,
}: {
  label: string;
  budget: number;
  rec: ReturnType<typeof optimizeBudgetPortfolio>;
  vsBaseline: number;
  current?: boolean;
}) {
  const delta = rec.portfolioJobsDelta - vsBaseline;
  const pctChange = vsBaseline !== 0 ? (delta / Math.abs(vsBaseline)) * 100 : 0;
  return (
    <div
      className={`rounded-lg p-3 border-2 ${current ? "border-[var(--foreground)]" : "border-divider"}`}
    >
      <p className="text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1">
        {label}
      </p>
      <p className="text-base font-bold text-[var(--foreground)] tabular-nums mb-1">
        ${budget.toFixed(0)}M
      </p>
      <p className="text-sm tabular-nums" style={{ color: rec.portfolioJobsDelta >= 0 ? "#3a8a4f" : "#d4493a" }}>
        {formatJobs(rec.portfolioJobsDelta, true)} jobs
      </p>
      {!current && (
        <p className="text-[11px] text-[var(--muted)] mt-1">
          {delta >= 0 ? "+" : ""}
          {formatJobs(delta)} vs current ({pctChange >= 0 ? "+" : ""}
          {pctChange.toFixed(0)}%)
        </p>
      )}
      <p className="text-[11px] text-[var(--muted)] mt-1">
        {rec.selected.length} {rec.selected.length === 1 ? "policy" : "policies"} ·{" "}
        {rec.categoriesCovered.length}/4 categories
      </p>
    </div>
  );
}
