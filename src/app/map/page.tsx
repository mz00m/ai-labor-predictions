import alternative from "@/data/risk/county-comparison.json";
export { generateMetadata } from "./metadata";

import occupationRiskData from "@/data/risk/occupation-risk.json";
import sectorRiskData from "@/data/risk/sector-risk.json";
import stateRiskData from "@/data/risk/state-risk.json";
import chatgptUseData from "@/data/risk/state-chatgpt-use.json";
import countyRiskData from "@/data/risk/county-risk.json";
import statePathsData from "@/data/regional/us-states-svg-paths.json";
import msaPathsData from "@/data/regional/us-msas-svg-paths.json";
import msaSummaryData from "@/data/regional/msa-summary.json";
import crosswalkData from "@/data/regional/cbsa-county-crosswalk.json";

import OccupationRiskTable from "@/components/map/OccupationRiskTable";
import RegionalExplorer from "@/components/map/RegionalExplorer";
import EmployerEvidence from "@/components/map/EmployerEvidence";
import ReaderFeedback from "@/components/ReaderFeedback";
import context from "@/data/risk/work-context.json";
import { contactByGroup, nationalGroupShares, nationalResidentShare } from "@/components/map/countyRisk";
import MapMethodology from "@/components/map/MapMethodology";
import {
  OccupationRisk,
  OccupationRiskFile,
  SectorAggregate,
  SectorRisk,
  SectorRiskFile,
  prettyCategory,
} from "@/components/map/types";

// Build-time aggregation: derive per-sector time-share buckets by
// employment-weighting the occupation-level pctHighRiskTime etc. The sector
// data file does not yet ship those fields; this keeps the page resilient
// either way.
function aggregateSectors(
  occFile: OccupationRiskFile,
  sectorFile: SectorRiskFile
): SectorAggregate[] {
  const byCategory = new Map<
    string,
    { jobs: number; high: number; med: number; low: number }
  >();

  for (const occ of occFile.occupations) {
    const w = occ.jobs || 0;
    if (w === 0) continue;
    const prev = byCategory.get(occ.category) ?? {
      jobs: 0,
      high: 0,
      med: 0,
      low: 0,
    };
    prev.jobs += w;
    prev.high += w * (occ.pctHighRiskTime ?? 0);
    prev.med += w * (occ.pctMediumRiskTime ?? 0);
    prev.low += w * (occ.pctLowRiskTime ?? 0);
    byCategory.set(occ.category, prev);
  }

  return sectorFile.sectors.map((s: SectorRisk): SectorAggregate => {
    const agg = byCategory.get(s.category);
    let high = 0;
    let med = 0;
    let low = 0;
    if (agg && agg.jobs > 0) {
      high = agg.high / agg.jobs;
      med = agg.med / agg.jobs;
      low = agg.low / agg.jobs;
    }
    // Renormalize defensively
    const sum = high + med + low;
    if (sum > 0 && Math.abs(sum - 100) > 0.5) {
      const k = 100 / sum;
      high *= k;
      med *= k;
      low *= k;
    }

    return {
      ...s,
      label: s.label ?? prettyCategory(s.category),
      activityCoverage: s.totalJobs ? (agg?.jobs ?? 0) / s.totalJobs : 0,
      pctHighRiskTime: high,
      pctMediumRiskTime: med,
      pctLowRiskTime: low,
    };
  });
}

export default function MapPage() {
  const occupationFile = occupationRiskData as unknown as OccupationRiskFile;
  const sectorFile = sectorRiskData as unknown as SectorRiskFile;

  const occupations: OccupationRisk[] = occupationFile.occupations;

  const sectors = aggregateSectors(occupationFile, sectorFile).sort(
    (a, b) => b.weightedNetRisk - a.weightedNetRisk
  );

  const totalJobs = sectors.reduce((sum, s) => sum + (s.totalJobs || 0), 0);

  // Titles without a score stay searchable but are never treated as unflagged.
  const rated = occupationRiskData.occupations;
  const unrated = occupationRiskData.unrated.filter(o => o.jobs > 0);
  const profiles = [
    ...rated.map(({ slug, title, category, archetype, jobs, netRisk100 }) =>
      ({ slug, title, category, archetype, jobs, netRisk100 })),
    ...unrated.map(job => ({ ...job, archetype: "", limited: true })),
  ].sort((a, b) => b.jobs - a.jobs);
  const usShare = nationalResidentShare(countyRiskData.counties);

  return (
    <main id="main-content" tabIndex={-1} className="pt-6 sm:pt-8 pb-16">
      {/* Full-width hero strip + explorer */}
      <section className="px-4 sm:px-6 lg:px-10">
        <div className="max-w-[1600px] mx-auto">
          {/* Compact eyebrow + headline above the map */}
          <div className="mb-5 sm:mb-6">
            <div className="flex items-end justify-between gap-6 flex-wrap">
              <h1 className="publication-title">
                How could AI change jobs near you?
              </h1>
              <p className="text-sm text-[var(--muted)] max-w-[460px] leading-relaxed">
                Find your job or county. Compare automation risk, hiring, job gains and losses, and new businesses.
              </p>
            </div>
          </div>

          <RegionalExplorer
            stateRisk={stateRiskData as any}
            statePaths={statePathsData as any}
            msaPaths={msaPathsData as any}
            msaSummary={msaSummaryData as any}
            countyRisk={countyRiskData as any}
            crosswalk={crosswalkData as any}
            chatgptUse={chatgptUseData as any}
            occupations={profiles}
            usShare={usShare}
            alternative={alternative}
            contactGroups={contactByGroup(rated, context.bySlug)}
            groupShares={nationalGroupShares(occupationRiskData.occupations)}
            nationalSectors={sectors}
            nationalTotalJobs={totalJobs}
          />
        </div>
      </section>

      {/* Downstream constrained sections */}
      <div className="px-6 sm:px-10">
        <div className="max-w-[1100px] mx-auto">
          <ReaderFeedback surface="places" className="mb-6" />
          <EmployerEvidence />
          <section className="mt-12 mb-12">
            <details className="group">
              <summary className="cursor-pointer list-none">
                <div className="flex items-baseline justify-between gap-4 border-t border-strong pt-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] opacity-60 mb-1">
                      U.S. job profiles
                    </p>
                    <h2 className="text-xl sm:text-2xl font-bold text-heading leading-tight">
                      Compare {occupations.length.toLocaleString("en-US")} occupations
                    </h2>
                    <p className="text-sm text-[var(--muted)] mt-1 max-w-[640px]">
                      Search also includes {unrated.length} jobs without scores.
                    </p>
                  </div>
                  <span className="text-2xs text-[var(--muted)] group-open:hidden shrink-0 pt-2">
                    Show table &darr;
                  </span>
                  <span className="text-2xs text-[var(--muted)] hidden group-open:inline shrink-0 pt-2">
                    Hide table &uarr;
                  </span>
                </div>
              </summary>
              <div className="mt-6">
                <OccupationRiskTable occupations={occupations} />
              </div>
            </details>
          </section>

          <MapMethodology rated={rated.length} unrated={unrated.length} partial={rated.filter(o => o.onetCoverage < 1).length} countyYear={countyRiskData.year} modelDate={new Date(occupationRiskData.generatedAt).toLocaleDateString("en-US", {
            year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
          })} />
        </div>
      </div>
    </main>
  );
}
