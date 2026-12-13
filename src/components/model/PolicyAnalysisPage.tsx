"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import btosData from "@/data/btos-sectors.json";
import RegionalScenarioNote from "@/components/model/RegionalScenarioNote";
import RegionCombobox from "@/components/model/RegionCombobox";
import ModelToolsNav from "@/components/model/ModelToolsNav";
import SectorDistributionStrip from "@/components/model/SectorDistributionStrip";
import CustomPolicyDialog from "@/components/model/CustomPolicyDialog";
import { loadCustomPolicies, removeCustomPolicy } from "@/lib/custom-policies";
import { useEffect } from "react";
import regionsData from "@/data/regions.json";
import policiesData from "@/data/policies.json";
import {
  Sector,
  Knobs,
  DEFAULT_KNOBS,
  CAPABILITY_ANCHOR,
  computeSector,
  applyPolicy,
  regionalAggregate,
  findDominantRisk,
  findSensitivityFlip,
  computeRobustnessBand,
  Region,
  ModelPolicy,
  KNOB_META,
  ARCHETYPE_META,
  generateStateWioaPolicy,
  groupPoliciesByTopic,
  PolicyTopic,
} from "@/lib/composite-model";

const sectors = btosData.sectors as Sector[];
const regions = regionsData.regions as Region[];
const staticCatalog = policiesData.policies as unknown as ModelPolicy[];

// Scenario presets — borrowed from /model with consistent definitions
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

export default function PolicyAnalysisPage() {
  const [regionId, setRegionId] = useState<string>("pittsburgh");
  const [scenarioId, setScenarioId] = useState<keyof typeof SCENARIOS>("steady");
  const [policyId, setPolicyId] = useState<string | null>(null);
  const [customPolicies, setCustomPolicies] = useState<ModelPolicy[]>([]);
  const [uploadOpen, setUploadOpen] = useState(false);

  // Load custom policies from localStorage on mount
  useEffect(() => {
    setCustomPolicies(loadCustomPolicies());
  }, []);

  const region = regions.find((r) => r.id === regionId)!;
  const knobs = SCENARIOS[scenarioId].knobs;
  // Catalog = static policies + dynamic state WIOA + user-uploaded custom policies
  const fullCatalog = useMemo<ModelPolicy[]>(
    () => [...customPolicies, ...staticCatalog, generateStateWioaPolicy(region)],
    [region, customPolicies]
  );
  const policy = policyId ? fullCatalog.find((p) => p.id === policyId) ?? null : null;

  // Baseline (no policy)
  const baseImpacts = useMemo(
    () => sectors.map((s) => computeSector(s, knobs)),
    [knobs]
  );
  const baseAggregate = useMemo(
    () => regionalAggregate(baseImpacts, region),
    [baseImpacts, region]
  );

  // With policy
  const { sectors: postSectors, knobs: postKnobs } = useMemo(() => {
    if (!policy) return { sectors, knobs };
    return applyPolicy(sectors, knobs, policy);
  }, [policy, knobs]);

  const policyImpacts = useMemo(
    () => postSectors.map((s) => computeSector(s, postKnobs)),
    [postSectors, postKnobs]
  );
  const policyAggregate = useMemo(
    () => regionalAggregate(policyImpacts, region),
    [policyImpacts, region]
  );

  // Trust mechanisms
  const dominantRisk = useMemo(
    () => findDominantRisk(baseAggregate, sectors),
    [baseAggregate]
  );
  const sensitivityFlips = useMemo(
    () => findSensitivityFlip(sectors, knobs, region, policy ?? undefined),
    [knobs, region, policy]
  );
  const robustness = useMemo(
    () => computeRobustnessBand(sectors, knobs, region, policy ?? undefined),
    [knobs, region, policy]
  );

  const policyDelta = policyAggregate.totalJobsImpacted - baseAggregate.totalJobsImpacted;

  return (
    <div className="max-w-[1100px] mx-auto">
      <ModelToolsNav active="/model/policy" />
      {/* Header */}
      <header className="mb-8">
        <h1 className="publication-title mb-2">Would a job program help?</h1>
        <p className="publication-deck">Compare local jobs with and without a program.</p>
      </header>

      {/* Step 1 — Region */}
      <Step number={1} title="Pick a region">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
          <div>
            <RegionCombobox regions={regions} regionId={regionId} setRegionId={setRegionId} />
            <p className="text-sm text-[var(--muted)] mt-2 leading-[1.6]">
              <strong className="text-[var(--foreground)]">{region.name}.</strong> {region.concentrationNote}
            </p>
          </div>
          <RegionSectorMix region={region} />
        </div>
        <RegionalScenarioNote region={region} />
      </Step>

      {/* Step 2 — Scenario */}
      <Step number={2} title="Pick a scenario">
        <p className="text-sm text-[var(--muted)] mb-3">
          Estimated job change in {region.name} after {knobs.horizonYears} years without a new policy.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {Object.entries(SCENARIOS).map(([id, s]) => {
            const preview = sectors.map((sec) => computeSector(sec, s.knobs));
            const previewAgg = regionalAggregate(preview, region);
            const previewJobs = previewAgg.totalJobsImpacted;
            return (
              <button
                key={id}
                onClick={() => setScenarioId(id as keyof typeof SCENARIOS)}
                className={`text-left p-3.5 rounded-lg border-2 transition-colors hover:border-[var(--foreground)] ${
                  scenarioId === id ? "border-[var(--foreground)] bg-card" : "border-card bg-card"
                }`}
              >
                <p className="text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1">
                  {s.tagline}
                </p>
                <p className="text-sm font-semibold text-[var(--foreground)] mb-1.5">{s.name}</p>
                <p
                  className="text-base font-bold tabular-nums"
                  style={{ color: previewJobs >= 0 ? "#3a8a4f" : "#d4493a" }}
                >
                  {formatJobs(previewJobs, true)} jobs
                </p>
              </button>
            );
          })}
        </div>
      </Step>

      {/* Step 3 — Policy */}
      <Step number={3} title="Pick a policy to review">
        <div className="mb-3 flex items-center justify-between flex-wrap gap-2">
          <p className="text-sm text-[var(--muted)]">
            {staticCatalog.length} programs plus your state workforce plan
            {customPolicies.length > 0 && (
              <span className="text-[var(--accent-text)]">
                {" "}
                + {customPolicies.length} of your custom polic{customPolicies.length === 1 ? "y" : "ies"}
              </span>
            )}
            .
          </p>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="text-sm px-3 py-1.5 rounded border border-[var(--accent-text)] text-[var(--accent-text)] hover:bg-[var(--accent-text)] hover:text-white transition-colors"
          >
            + Upload your own policy
          </button>
        </div>
        <div className="space-y-5">
          {groupPoliciesByTopic(fullCatalog).map(({ topic, policies: topicPolicies }) => (
            <PolicyTopicGroup
              key={topic.id}
              topic={topic}
              policies={topicPolicies}
              selectedId={policyId}
              onSelect={(id) => setPolicyId(id)}
            />
          ))}
        </div>
      </Step>

      {/* Step 4 — Diagnostic Report */}
      {policy && (
        <div className="mt-10 bg-card border border-card rounded-lg p-6 sm:p-8">
          <div className="flex items-baseline justify-between mb-1 flex-wrap gap-2">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
              Diagnostic report — {region.name}
            </p>
            <p className="text-xs text-[var(--muted)]">
              Scenario: <strong className="text-[var(--foreground)]">{SCENARIOS[scenarioId].name}</strong>
              {" · "}Horizon: {knobs.horizonYears}yr
            </p>
          </div>
          <h2 className="text-2xl font-bold text-[var(--foreground)] mb-3 leading-tight">
            {policy.name}
          </h2>

          {/* VERDICT — one-sentence lead */}
          <VerdictBanner
            policy={policy}
            region={region}
            policyDelta={policyDelta}
            dominantRisk={dominantRisk}
          />

          {/* Regional baseline */}
          <ReportSection
            heading="Without the program"
            subhead={`Job change in ${region.name} after ${knobs.horizonYears} years.`}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
              <BigStat label="Fewer jobs" value={formatJobs(baseAggregate.jobsLost, true)} color="#d4493a" />
              <BigStat label="More jobs" value={formatJobs(baseAggregate.jobsAdded, true)} color="#3a8a4f" />
              <BigStat label="Net change" value={formatJobs(baseAggregate.totalJobsImpacted, true)} color={baseAggregate.totalJobsImpacted < 0 ? "#d4493a" : "#3a8a4f"} />
            </div>
            <RegionalTopSectors agg={baseAggregate} max={5} />
            <SectorDistributionStrip aggregate={baseAggregate} />
          </ReportSection>

          {/* With policy */}
          <ReportSection
            heading="With this policy in place"
            subhead="The last number shows the difference the program makes in this scenario."
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
              <BigStat label="Fewer jobs (with policy)" value={formatJobs(policyAggregate.jobsLost, true)} color="#d4493a" />
              <BigStat label="More jobs (with policy)" value={formatJobs(policyAggregate.jobsAdded, true)} color="#3a8a4f" />
              <BigStat
                label="Net job change"
                value={formatJobs(policyAggregate.totalJobsImpacted, true)}
                color={policyAggregate.totalJobsImpacted < 0 ? "#d4493a" : "#3a8a4f"}
              />
              <BigStat
                label="Difference in jobs"
                value={formatJobs(policyDelta,true)}
                color={policyDelta > 1000 ? "#3a8a4f" : policyDelta < -1000 ? "#d4493a" : "#7a7e8b"}
              />
            </div>

            {/* Sector breakdown — post-policy AND delta */}
            <PostPolicySectorBreakdown
              baseline={baseAggregate}
              postPolicy={policyAggregate}
              max={6}
            />
            <SectorDistributionStrip
              aggregate={policyAggregate}
              caption="Each dot shows one industry with the program."
            />

            <p className="text-sm text-[var(--muted)] leading-[1.65] mt-4">
              <strong className="text-[var(--foreground)]">Model-implied cost per net job:</strong>{" "}
              {Math.abs(policyDelta) > 0
                ? `~$${((policy.typicalCostMillions * 1_000_000) / Math.abs(policyDelta)).toFixed(0)}`
                : `Policy investment ($${policy.typicalCostMillions}M) showed no net regional jobs delta at the modeled horizon`}
              .{" "}
              <span className="italic">
                This divides the budget by the estimated number of jobs gained or lost.
              </span>
            </p>
          </ReportSection>

          {/* SECTION C — Workforce impact */}
          <ReportSection
            heading="Workforce impact"
            subhead="Who the program aims to help and how."
          >
            {/* Target populations */}
            {policy.targetPopulations && policy.targetPopulations.length > 0 && (
              <div className="mb-4">
                <p className="text-xs uppercase tracking-wider text-[var(--muted)] mb-2">
                  Who benefits
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {policy.targetPopulations.map((pop) => (
                    <span
                      key={pop}
                      className="text-xs px-2 py-1 rounded bg-[var(--background)] border border-divider text-[var(--foreground)]"
                    >
                      {pop}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Workforce impacts */}
            {policy.workforceImpacts && policy.workforceImpacts.length > 0 && (
              <div className="mb-4">
                <p className="text-xs uppercase tracking-wider text-[var(--muted)] mb-2">
                  What changes
                </p>
                <ul className="space-y-1.5 text-sm text-[var(--muted)] leading-[1.6] list-disc ml-5">
                  {policy.workforceImpacts.map((imp, i) => (
                    <li key={i}>{imp}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Sectors lifted */}
            {policy.targetSectors && policy.targetSectors.length > 0 && (
              <div className="mb-4">
                <p className="text-xs uppercase tracking-wider text-[var(--muted)] mb-2">
                  Sectoral focus in {region.name}
                </p>
                <p className="text-sm text-[var(--muted)] leading-[1.6]">
                  Concentrates effort on{" "}
                  {policy.targetSectors
                    .map((naics) => {
                      const s = sectors.find((x) => x.naics === naics);
                      const share = region.sectorShares[naics] ?? 0;
                      return s ? `${s.name} (${(share * 100).toFixed(1)}% of regional jobs)` : naics;
                    })
                    .join("; ")}
                  .
                </p>
              </div>
            )}

            {/* Secondary: model dimensions moved */}
            <div className="mt-5 pt-4 border-t border-divider">
              <p className="text-xs uppercase tracking-wider text-[var(--muted)] mb-2">
                What the program changes
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {(["adoption", "friction"] as const).map((cat) => {
                  const meta = FRAMEWORK_LABELS[cat];
                  const covered = policy.addresses.includes(cat);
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
                <span className="text-[11px] text-[var(--muted)] italic ml-2">
                  Policies leave AI capabilities and customer demand unchanged in this model.
                </span>
              </div>
            </div>
          </ReportSection>

          {/* SECTION D — Gap callout (TRUST: attribution) */}
          {dominantRisk && (
            <ReportSection
              heading="Gap analysis — dominant regional risk"
              subhead="The dominant local risk and whether this policy addresses it."
            >
              <div
                className="rounded-lg p-4 mb-3 border-l-4"
                style={{
                  borderColor: FRAMEWORK_LABELS[dominantRisk.category].color,
                  background: `${FRAMEWORK_LABELS[dominantRisk.category].color}10`,
                }}
              >
                <p className="text-xs uppercase tracking-wider text-[var(--muted)] mb-1">
                  Dominant regional risk
                </p>
                <p className="text-base font-semibold text-[var(--foreground)] mb-2">
                  {dominantRisk.sector.name}{" "}
                  <span className="font-normal text-[var(--muted)] text-sm">
                    · {formatJobs(dominantRisk.sector.regionalJobsImpacted, true)} jobs in {region.name}
                  </span>
                </p>
                <p className="text-sm text-[var(--muted)] leading-[1.6] mb-2">
                  {dominantRisk.driverNarrative}
                </p>
                {/* Driver attribution (trust) */}
                <details className="text-xs">
                  <summary className="cursor-pointer text-[var(--accent-text)] hover:underline">
                    Why this risk &mdash; underlying parameters
                  </summary>
                  <ul className="mt-2 space-y-1 text-[var(--muted)]">
                    {dominantRisk.drivers.map((d) => (
                      <li key={d.paramOrKnob}>
                        <strong className="text-[var(--foreground)]">{d.paramOrKnob} = {d.value.toFixed(2)}</strong>{" "}
                        — {d.role}
                      </li>
                    ))}
                  </ul>
                </details>
              </div>

              {dominantRisk.category === "capability" || dominantRisk.category === "demand" ? (
                <div className="rounded-lg p-4 bg-[#a36e1e10] border border-[#a36e1e40]">
                  <p className="text-sm font-semibold text-[#a36e1e] mb-1">
                    What the policy can’t change
                  </p>
                  <p className="text-sm text-[var(--muted)] leading-[1.6]">
                    The biggest risk for {dominantRisk.sector.name} comes from {FRAMEWORK_LABELS[dominantRisk.category].label.toLowerCase()}. This stays fixed in the model.
                  </p>
                </div>
              ) : !policy.addresses.includes(dominantRisk.category) ? (
                <div className="rounded-lg p-4 bg-[#d4493a10] border border-[#d4493a40]">
                  <p className="text-sm font-semibold text-[#a53024] mb-1">
                    The program misses the biggest risk
                  </p>
                  <p className="text-sm text-[var(--muted)] leading-[1.6]">
                    Other programs could address {FRAMEWORK_LABELS[dominantRisk.category].label.toLowerCase()} in {dominantRisk.sector.name}.
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-2 italic">
                    Suggested adjacent: {suggestedAdjacent(dominantRisk.category, fullCatalog, policy.id).map((p) => p.name).join(", ") || "—"}
                  </p>
                </div>
              ) : (
                <div className="rounded-lg p-4 bg-[#3a8a4f10] border border-[#3a8a4f40]">
                  <p className="text-sm font-semibold text-[#2e6e3f] mb-1">
                    The program targets the biggest risk
                  </p>
                  <p className="text-sm text-[var(--muted)] leading-[1.6]">
                    The program affects {FRAMEWORK_LABELS[dominantRisk.category].label.toLowerCase()}. Check how much the result depends on that assumption below.
                  </p>
                </div>
              )}
            </ReportSection>
          )}

          {/* SECTION E — Trust: what would change this */}
          <ReportSection
            heading="What would change this assessment"
            subhead="What would turn a job gain into a loss, or a loss into a gain?"
          >
            {sensitivityFlips.length === 0 ? (
              <p className="text-sm text-[var(--muted)] italic">
                Changing any one major setting within its limits keeps the result in the same direction.
              </p>
            ) : (
              <div className="space-y-2">
                {sensitivityFlips.map((flip) => {
                  const pctChange = ((flip.flipValue - flip.currentValue) / Math.max(0.01, Math.abs(flip.currentValue))) * 100;
                  return (
                    <div key={flip.knob} className="rounded-lg p-3 bg-[var(--background)] border border-divider">
                      <p className="text-sm text-[var(--foreground)] mb-1">
                        <strong>{flip.knobLabel}</strong>{" "}
                        would need to move from{" "}
                        <code className="bg-card px-1.5 py-0.5 rounded text-xs">{flip.currentValue.toFixed(2)}</code>{" "}
                        to{" "}
                        <code className="bg-card px-1.5 py-0.5 rounded text-xs">{flip.flipValue.toFixed(2)}</code>{" "}
                        ({pctChange >= 0 ? "+" : ""}{pctChange.toFixed(0)}%)
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        That would shift the regional net from{" "}
                        <span style={{ color: flip.baselineNetJobs < 0 ? "#d4493a" : "#3a8a4f" }}>
                          {formatJobs(flip.baselineNetJobs, true)} jobs
                        </span>{" "}
                        to{" "}
                        <span style={{ color: flip.flippedNetJobs < 0 ? "#d4493a" : "#3a8a4f" }}>
                          {formatJobs(flip.flippedNetJobs, true)} jobs
                        </span>
                        {flip.feasible ? (
                          <span className="ml-2 px-1.5 py-0.5 bg-[#a36e1e15] text-[#a36e1e] text-[10px] uppercase tracking-wider rounded">
                            Feasible move
                          </span>
                        ) : (
                          <span className="ml-2 px-1.5 py-0.5 bg-[#5a677015] text-[#5a6770] text-[10px] uppercase tracking-wider rounded">
                            Large move — robust
                          </span>
                        )}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </ReportSection>

          {/* SECTION F — Trust: robustness band with confidence interpretation */}
          <ReportSection
            heading="How much do assumptions change the result?"
            subhead="These three scenarios show the total change in regional jobs with the program in place."
          >
            <ConfidenceBanner robustness={robustness} regionName={region.name} />
            <RobustnessBar
              pessimistic={robustness.pessimistic}
              baseline={robustness.baseline}
              optimistic={robustness.optimistic}
            />
            <p className="text-xs text-[var(--muted)] mt-3 italic">
              Varied inputs: demand elasticity, AI capability doubling time, productivity uplift, trust, and regulation.
              Inputs move by up to 50%, subject to the model’s limits.
            </p>
          </ReportSection>

          {/* SECTION G — Historical analog */}
          <ReportSection
            heading="Historical analog & evidence"
            subhead="Research on similar programs."
          >
            <div className="rounded-lg p-4 bg-[var(--background)] border border-divider">
              <p className="text-xs uppercase tracking-wider text-[var(--muted)] mb-1.5">
                Evidence base for {policy.name}
              </p>
              <p className="text-sm text-[var(--muted)] leading-[1.65] mb-2">
                {policy.evidence}
              </p>
              <a
                href={policy.evidenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[var(--accent-text)] hover:underline"
              >
                → Source
              </a>
            </div>
          </ReportSection>

          {/* SECTION H — Recommended actions */}
          <ReportSection
            heading="Checks before acting on this scenario"
            subhead=""
          >
            <ol className="space-y-2.5 text-sm text-[var(--muted)] leading-[1.65] list-decimal ml-5">
              <li>
                Compare all three scenarios. Look for results that hold across them.
              </li>
              {dominantRisk && !(policy.addresses as readonly string[]).includes(dominantRisk.category) && (
                <li>
                  Check how {FRAMEWORK_LABELS[dominantRisk.category].label.toLowerCase()} affects employers in {region.name}.
                </li>
              )}
              {sensitivityFlips.length > 0 && sensitivityFlips[0].feasible && (
                <li>
                  Watch the assumption most likely to change the result · {sensitivityFlips[0].knobLabel}.
                </li>
              )}
              <li>
                Check the assumptions against current figures from{" "}
                <a
                  href="https://artificialanalysis.ai/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent-text)] hover:underline"
                >
                  Artificial Analysis
                </a>{" "}
                and the Census Bureau. The model uses saved figures.
              </li>
              <li>
                Track actual hiring and pay after the program starts.
              </li>
            </ol>
          </ReportSection>

          {/* Footer */}
          <div className="mt-8 pt-5 border-t border-divider">
            <p className="text-xs text-[var(--muted)] italic leading-[1.6]">
              Sources · BLS regional jobs, Artificial Analysis ({CAPABILITY_ANCHOR.fetchedAt.slice(0,10)}), the Census business survey and Bessen (2019).{" "}
              <Link href="/model" className="text-[var(--accent-text)] hover:underline">
                Adjust the assumptions
              </Link>
              .
            </p>
          </div>
        </div>
      )}

      {!policy && (
        <div className="mt-10 bg-card border border-card rounded-lg p-8 text-center">
          <p className="text-sm text-[var(--muted)]">
            Pick a policy above to generate the diagnostic report.
          </p>
        </div>
      )}

      <CustomPolicyDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onAdded={(p) => {
          setCustomPolicies((prev) => [p, ...prev.filter((x) => x.id !== p.id)]);
          setPolicyId(p.id);
          setUploadOpen(false);
        }}
      />
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────────

function suggestedAdjacent(
  cat: "adoption" | "capability" | "demand" | "friction",
  all: ModelPolicy[],
  excludeId: string
): ModelPolicy[] {
  return all.filter((p) => p.id !== excludeId && (p.addresses as readonly string[]).includes(cat)).slice(0, 2);
}

function formatJobs(n: number, signed = false): string {
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  const abs = Math.abs(n);
  let core: string;
  if (abs >= 1_000_000) core = `${(abs / 1_000_000).toFixed(2)}M`;
  else if (abs >= 1_000) core = `${(abs / 1_000).toFixed(1)}K`;
  else core = `${Math.round(abs)}`;
  return signed ? `${sign}${core}` : core;
}

// ────────────────────────────────────────────────────────────────────
// Components
// ────────────────────────────────────────────────────────────────────

function ConfidenceBanner({
  robustness,
  regionName,
}: {
  robustness: ReturnType<typeof computeRobustnessBand>;
  regionName: string;
}) {
  const allPositive = robustness.pessimistic > 0 && robustness.baseline > 0 && robustness.optimistic > 0;
  const allNegative = robustness.pessimistic < 0 && robustness.baseline < 0 && robustness.optimistic < 0;
  const outcomes = [robustness.pessimistic, robustness.baseline, robustness.optimistic];
  const low = Math.min(...outcomes);
  const high = Math.max(...outcomes);
  const straddles = low < 0 && high > 0;

  let label: string;
  let color: string;
  let interpretation: string;

  if (allPositive) {
    label = "Job gains in all three runs";
    color = "#3a8a4f";
    interpretation = `All three modeled runs show net gains in ${regionName}, with a low of ${formatJobs(low, true)} jobs. Other assumptions were not tested.`;
  } else if (allNegative) {
    label = "Job declines in all three runs";
    color = "#d4493a";
    interpretation = `All three modeled runs show net declines in ${regionName}, with a high of ${formatJobs(high, true)} jobs. Other assumptions were not tested.`;
  } else if (straddles) {
    label = "Direction flips across runs";
    color = "#a36e1e";
    interpretation = `Net regional results range from ${formatJobs(low, true)} to ${formatJobs(high, true)} jobs. This does not say whether the policy itself helps or hurts in those runs.`;
  } else {
    label = "No clear directional change in these runs";
    color = "#7a7e8b";
    interpretation = `The three runs range from ${formatJobs(low, true)} to ${formatJobs(high, true)} jobs. Treat small modeled changes as a reason to check local evidence.`;
  }

  return (
    <div className="rounded-lg p-4 mb-4 border-l-4" style={{ borderColor: color, background: `${color}10` }}>
      <p className="text-xs uppercase tracking-[0.15em] font-bold mb-1" style={{ color }}>
        {label}
      </p>
      <p className="text-sm text-[var(--foreground)] leading-[1.55]">
        {interpretation}
      </p>
    </div>
  );
}

function VerdictBanner({
  policy,
  region,
  policyDelta,
  dominantRisk,
}: {
  policy: ModelPolicy;
  region: Region;
  policyDelta: number;
  dominantRisk: ReturnType<typeof findDominantRisk>;
}) {
  // Categorize the verdict
  const meaningful = Math.abs(policyDelta) > 500;
  const positive = policyDelta > 500;
  const structural = dominantRisk && (dominantRisk.category === "capability" || dominantRisk.category === "demand");
  const gapPresent =
    dominantRisk && !structural && !(policy.addresses as readonly string[]).includes(dominantRisk.category);

  // Build the verdict
  let verdict: string;
  let tone: "positive" | "caution" | "neutral";
  if (!meaningful) {
    verdict = `The model shows little change in ${region.name} with ${policy.name}.`;
    tone = "neutral";
  } else if (positive && !gapPresent && !structural) {
    verdict = `The model estimates ${formatJobs(policyDelta)} more jobs in ${region.name} with ${policy.name}.`;
    tone = "positive";
  } else if (positive && gapPresent && dominantRisk) {
    verdict = `The model estimates ${formatJobs(policyDelta)} more jobs. The biggest local risk remains.`;
    tone = "caution";
  } else if (positive && structural && dominantRisk) {
    verdict = `The model estimates ${formatJobs(policyDelta)} more jobs in ${region.name}. The program can’t change ${FRAMEWORK_LABELS[dominantRisk.category as keyof typeof FRAMEWORK_LABELS].label.toLowerCase()}.`;
    tone = "positive";
  } else {
    verdict = `The model estimates ${formatJobs(Math.abs(policyDelta))} fewer jobs in ${region.name} with this program.`;
    tone = "caution";
  }

  const color = tone === "positive" ? "#3a8a4f" : tone === "caution" ? "#a36e1e" : "#7a7e8b";
  const bg = tone === "positive" ? "#3a8a4f10" : tone === "caution" ? "#a36e1e10" : "#7a7e8b10";

  return (
    <div
      className="rounded-lg p-5 mb-6 border-l-4"
      style={{ borderColor: color, background: bg }}
    >
      <p className="text-[10px] uppercase tracking-[0.18em] font-semibold mb-1.5" style={{ color }}>
        Model estimate
      </p>
      <p className="text-base sm:text-lg text-[var(--foreground)] leading-[1.55] font-medium">
        {verdict}
      </p>
    </div>
  );
}

function PostPolicySectorBreakdown({
  baseline,
  postPolicy,
  max,
}: {
  baseline: ReturnType<typeof regionalAggregate>;
  postPolicy: ReturnType<typeof regionalAggregate>;
  max: number;
}) {
  // Build per-sector rows showing baseline jobs, post-policy jobs, and delta
  const baseBySector = new Map(baseline.bySector.map((s) => [s.naics, s]));
  const merged = postPolicy.bySector.map((post) => {
    const base = baseBySector.get(post.naics);
    const baseJobs = base?.regionalJobsImpacted ?? 0;
    const policyDelta = post.regionalJobsImpacted - baseJobs;
    return {
      naics: post.naics,
      name: post.name,
      baseJobs,
      postJobs: post.regionalJobsImpacted,
      policyDelta,
      postPct: post.employmentDeltaPct,
    };
  });

  // Top sectors GAINING from policy vs. baseline
  const gainers = [...merged].filter((r) => r.policyDelta > 50).sort((a, b) => b.policyDelta - a.policyDelta).slice(0, max);
  // Top sectors STILL declining most under policy (where the policy didn't save them)
  const stillDeclining = [...merged].filter((r) => r.postJobs < -50).sort((a, b) => a.postJobs - b.postJobs).slice(0, max);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
      <div>
        <p className="text-xs uppercase tracking-wider text-[#3a8a4f] font-semibold mb-2">
          Sectors helped by the policy
        </p>
        {gainers.length === 0 ? (
          <p className="text-[var(--muted)] italic text-sm">
            No sectors show a meaningful jobs lift from this policy under this scenario.
          </p>
        ) : (
          <div className="space-y-1.5">
            {gainers.map((s) => (
              <div key={s.naics} className="text-xs">
                <div className="flex items-center justify-between border-b border-divider py-1.5 gap-2">
                  <span className="text-[var(--foreground)] truncate flex-1" title={s.name}>{s.name}</span>
                  <span className="tabular-nums font-medium text-[#3a8a4f]">
                    +{formatJobs(s.policyDelta)}
                  </span>
                </div>
                <p className="text-[10px] text-[var(--muted)] pl-0 mt-0.5">
                  Baseline: {s.baseJobs >= 0 ? "+" : "−"}{formatJobs(Math.abs(s.baseJobs))} →
                  With policy: {s.postJobs >= 0 ? "+" : "−"}{formatJobs(Math.abs(s.postJobs))}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
      <div>
        <p className="text-xs uppercase tracking-wider text-[#d4493a] font-semibold mb-2">
          Sectors still declining (policy didn&apos;t save these)
        </p>
        {stillDeclining.length === 0 ? (
          <p className="text-[var(--muted)] italic text-sm">
            No sectors show meaningful job decline under this policy. Strong coverage.
          </p>
        ) : (
          <div className="space-y-1.5">
            {stillDeclining.map((s) => (
              <div key={s.naics} className="text-xs">
                <div className="flex items-center justify-between border-b border-divider py-1.5 gap-2">
                  <span className="text-[var(--foreground)] truncate flex-1" title={s.name}>{s.name}</span>
                  <span className="tabular-nums font-medium text-[#d4493a]">
                    {formatJobs(s.postJobs, true)}
                  </span>
                </div>
                <p className="text-[10px] text-[var(--muted)] pl-0 mt-0.5">
                  Baseline: {formatJobs(s.baseJobs, true)} →
                  With policy: {formatJobs(s.postJobs, true)}
                  {s.policyDelta > 50 && <span className="text-[#3a8a4f]"> (modeled policy difference {formatJobs(s.policyDelta, true)})</span>}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PolicyTopicGroup({
  topic,
  policies,
  selectedId,
  onSelect,
}: {
  topic: PolicyTopic;
  policies: ModelPolicy[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <div className="rounded-lg overflow-hidden border" style={{ borderColor: `${topic.color}40` }}>
      <div
        className="px-4 py-3"
        style={{ background: `${topic.color}10`, borderBottom: `1px solid ${topic.color}40` }}
      >
        <div className="flex items-baseline justify-between flex-wrap gap-2">
          <p className="text-sm font-semibold" style={{ color: topic.color }}>
            {topic.label}
          </p>
          <p className="text-[10px] uppercase tracking-wider text-[var(--muted)] tabular-nums">
            {policies.length} {policies.length === 1 ? "policy" : "policies"}
          </p>
        </div>
        <p className="text-xs text-[var(--muted)] leading-[1.5] mt-1">
          {topic.description}
        </p>
      </div>
      <div className="p-3 bg-card grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {policies.map((p) => (
          <PolicyPickerCard
            key={p.id}
            policy={p}
            selected={selectedId === p.id}
            onSelect={() => onSelect(selectedId === p.id ? null : p.id)}
          />
        ))}
      </div>
    </div>
  );
}

function PolicyPickerCard({
  policy,
  selected,
  onSelect,
}: {
  policy: ModelPolicy;
  selected: boolean;
  onSelect: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={`rounded-lg border-2 transition-colors ${
        selected ? "border-[var(--foreground)] bg-[var(--background)]" : "border-divider bg-[var(--background)]"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="text-left p-3 w-full"
      >
        <div className="flex items-baseline justify-between gap-2 mb-1 flex-wrap">
          <p className="text-sm font-semibold text-[var(--foreground)]">{policy.name}</p>
          {selected && (
            <span className="text-[10px] uppercase tracking-wider text-[var(--accent-text)] font-semibold">
              ✓ Selected
            </span>
          )}
        </div>
        <p className="text-xs text-[var(--muted)] leading-[1.55] mb-2">{policy.tagline}</p>
        <div className="flex items-center gap-2 text-[10px] text-[var(--muted)] flex-wrap">
          <span>${policy.typicalCostMillions}M · {policy.durationYears}yr</span>
          <span>•</span>
          <span>{policy.targetSectors ? `Sectors: ${policy.targetSectors.join(", ")}` : "Cross-sector"}</span>
        </div>
      </button>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full text-left px-3 py-2 border-t border-divider text-[11px] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
      >
        {open ? "▴ Hide details" : "▾ Show details"}
      </button>
      {open && (
        <div className="px-3 pb-3 pt-1 space-y-2.5 text-xs text-[var(--muted)] leading-[1.55] border-t border-divider">
          <p>{policy.description}</p>

          {policy.targetPopulations && policy.targetPopulations.length > 0 && (
            <div>
              <p className="text-[9px] uppercase tracking-wider text-[var(--muted)] mb-1">Who benefits</p>
              <div className="flex flex-wrap gap-1">
                {policy.targetPopulations.map((pop) => (
                  <span key={pop} className="text-[10px] px-1.5 py-0.5 rounded bg-card text-[var(--foreground)]">
                    {pop}
                  </span>
                ))}
              </div>
            </div>
          )}

          {policy.workforceImpacts && policy.workforceImpacts.length > 0 && (
            <div>
              <p className="text-[9px] uppercase tracking-wider text-[var(--muted)] mb-1">What changes</p>
              <ul className="list-disc ml-4 space-y-0.5">
                {policy.workforceImpacts.map((imp, i) => (
                  <li key={i}>{imp}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-[11px] pt-1">
            <strong className="text-[var(--foreground)]">Evidence:</strong> {policy.evidence}{" "}
            <a
              href={policy.evidenceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-text)] hover:underline"
            >
              → source
            </a>
          </p>
        </div>
      )}
    </div>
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
      {subhead && (
        <p className="text-sm text-[var(--muted)] leading-[1.5] mb-4">{subhead}</p>
      )}
      {children}
    </div>
  );
}

function BigStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1">{label}</p>
      <p className="text-xl font-bold tabular-nums" style={{ color }}>
        {value}
      </p>
    </div>
  );
}

function RegionSectorMix({ region }: { region: Region }) {
  const top = Object.entries(region.sectorShares)
    .map(([naics, share]) => {
      const s = sectors.find((x) => x.naics === naics);
      return { naics, name: s?.name ?? naics, share };
    })
    .sort((a, b) => b.share - a.share)
    .slice(0, 5);

  return (
    <div className="bg-card border border-card rounded-lg p-3">
      <p className="text-[10px] uppercase tracking-wider text-[var(--muted)] mb-2">
        Top 5 sectors
      </p>
      <div className="space-y-1.5">
        {top.map((t) => (
          <div key={t.naics} className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[var(--foreground)] truncate" title={t.name}>
              {t.name}
            </span>
            <span className="text-[var(--muted)] tabular-nums flex-shrink-0">
              {(t.share * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function RegionalTopSectors({ agg, max }: { agg: ReturnType<typeof regionalAggregate>; max: number }) {
  const sorted = [...agg.bySector].sort((a, b) => a.regionalJobsImpacted - b.regionalJobsImpacted);
  const losers = sorted.slice(0, Math.min(max, sorted.length)).filter((s) => s.regionalJobsImpacted < 0);
  const winners = sorted.slice(-max).reverse().filter((s) => s.regionalJobsImpacted > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
      <div>
        <p className="text-xs uppercase tracking-wider text-[#3a8a4f] font-semibold mb-2">
          Top growth sectors
        </p>
        {winners.length === 0 ? (
          <p className="text-[var(--muted)] italic text-sm">No sectors with meaningful growth.</p>
        ) : (
          winners.map((s) => (
            <div key={s.naics} className="flex items-center justify-between border-b border-divider py-1.5">
              <span className="text-[var(--foreground)] text-xs truncate" title={s.name}>{s.name}</span>
              <span className="tabular-nums text-xs font-medium text-[#3a8a4f]">
                +{formatJobs(s.regionalJobsImpacted)} ({s.employmentDeltaPct >= 0 ? "+" : ""}{s.employmentDeltaPct.toFixed(2)}%)
              </span>
            </div>
          ))
        )}
      </div>
      <div>
        <p className="text-xs uppercase tracking-wider text-[#d4493a] font-semibold mb-2">
          Top decline sectors
        </p>
        {losers.length === 0 ? (
          <p className="text-[var(--muted)] italic text-sm">No sectors with meaningful decline.</p>
        ) : (
          losers.map((s) => (
            <div key={s.naics} className="flex items-center justify-between border-b border-divider py-1.5">
              <span className="text-[var(--foreground)] text-xs truncate" title={s.name}>{s.name}</span>
              <span className="tabular-nums text-xs font-medium text-[#d4493a]">
                −{formatJobs(Math.abs(s.regionalJobsImpacted))} ({s.employmentDeltaPct.toFixed(2)}%)
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function RobustnessBar({
  pessimistic,
  baseline,
  optimistic,
}: {
  pessimistic: number;
  baseline: number;
  optimistic: number;
}) {
  const min = Math.min(pessimistic, baseline, optimistic, 0);
  const max = Math.max(pessimistic, baseline, optimistic, 0);
  const range = max - min || 1;
  const zeroPct = ((0 - min) / range) * 100;
  const pessPct = ((pessimistic - min) / range) * 100;
  const basePct = ((baseline - min) / range) * 100;
  const optiPct = ((optimistic - min) / range) * 100;

  const runs = [
    { value: pessimistic, position: pessPct, label: "Adjusted inputs A", color: "#a36e1e" },
    { value: baseline, position: basePct, label: "Selected scenario", color: "#64748b" },
    { value: optimistic, position: optiPct, label: "Adjusted inputs B", color: "#5b7faf" },
  ];
  return (
    <figure className="rounded-lg bg-[var(--background)] p-4">
      <div className="relative mx-2 mb-4 h-6" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-card" />
        <span className="absolute inset-y-0 w-px bg-[var(--muted)]" style={{ left: `${zeroPct}%` }} />
        {runs.map(({ label, color, position }) => (
          <span key={label} className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white" style={{ left: `${position}%`, background: color }} />
        ))}
      </div>
      <dl className="grid gap-3 sm:grid-cols-3">
        {runs.map(({ label, color, value }) => (
          <div key={label} className="flex items-start gap-2">
            <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: color }} />
            <div>
              <dt className="text-xs font-semibold text-[var(--muted)]">{label}</dt>
              <dd className="text-sm font-semibold tabular-nums">{formatJobs(value, true)} jobs</dd>
            </div>
          </div>
        ))}
      </dl>
    </figure>
  );
}
