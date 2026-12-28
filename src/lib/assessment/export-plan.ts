import type { AssessmentReport, RoadmapPhase } from "./types";

export const exportNote =
  "This plan is based on your answers. Estimates are projections. Tasks may overlap and checking results takes time. " +
  "We may save your answers, upload details, summaries and report. Review this file before sharing it.";

// A completed plan may have none, some or all of the optional analyses.
// Preserve missing sections. The screen's placeholder scores are not findings.
export function exportPlan(saved: Partial<AssessmentReport>) {
  const profile = saved.organizationProfile;
  const risk = saved.riskAssessment;
  const phases = (["immediate", "mediumTerm", "longTerm"] as const)
    .map(key => saved.implementationRoadmap?.[key])
    .filter((phase): phase is RoadmapPhase => Boolean(
      phase?.actions?.length || phase?.objectives?.length ||
      phase?.expectedOutcomes?.length || phase?.estimatedInvestment?.trim()
    ));
  return {
    ...saved,
    organizationProfile: {
      ...profile,
      keyStrengths: profile?.keyStrengths ?? [],
      keyGaps: profile?.keyGaps ?? [],
    },
    pilot: saved.quickWins?.find(win => win.title?.trim() && win.description?.trim()),
    executiveSummary: saved.executiveSummary ?? "",
    taskAnalysis: saved.taskAnalysis ?? [],
    toolRecommendations: saved.toolRecommendations ?? [],
    phases,
    riskAssessment: risk?.displacementRisk?.trim() ? risk : undefined,
    roiProjections: saved.roiProjections?.filter(row =>
      row.projectedSavings?.trim() || row.currentCost?.trim() || row.basis?.trim() || row.calculationDetail?.trim()
    ) ?? [],
    furtherEvaluation: saved.furtherEvaluation ?? [],
  };
}
