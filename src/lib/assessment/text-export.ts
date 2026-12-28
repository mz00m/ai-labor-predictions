// Plain text export for assessment reports
// Generates a readable text document with all report sections

import { AssessmentReport, AssessmentIntake } from "./types";
import { exportNote, exportPlan } from "./export-plan";
import { INDUSTRY_LABELS, COMPANY_SIZE_LABELS, AI_MATURITY_LABELS } from "./types";

export function generateTextExport(
  intake: AssessmentIntake,
  saved: Partial<AssessmentReport>
): string {
  const report = exportPlan(saved);
  const lines: string[] = [];
  const hr = "═".repeat(60);
  const subhr = "─".repeat(40);

  let sectionNumber = 0;
  function section(title: string) {
    lines.push(`${++sectionNumber}. ${title}`, subhr);
  }

  // Header
  lines.push(hr);
  lines.push("AI ACTION PLAN");
  lines.push(intake.organizationName);
  lines.push(`Exported: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`);
  lines.push(`Industry: ${INDUSTRY_LABELS[intake.industry] || intake.industry}`);
  lines.push(`Size: ${COMPANY_SIZE_LABELS[intake.companySize] || intake.companySize}`);
  lines.push(hr);
  lines.push("");

  // Executive Summary
  section("EXECUTIVE SUMMARY");
  lines.push(report.executiveSummary);
  if (report.pilot) {
    lines.push("", "Try this first", report.pilot.title, report.pilot.description);
    if (report.pilot.toolSuggestion) lines.push(report.pilot.toolSuggestion);
  }
  lines.push("");

  if (report.organizationProfile.industryContext) {
    lines.push("Industry Context:");
    lines.push(report.organizationProfile.industryContext);
    lines.push("");
  }

  // AI Readiness
  if (saved.organizationProfile) {
    section("AI READINESS ASSESSMENT");
    if (report.organizationProfile.aiReadinessScore) lines.push(`Score: ${report.organizationProfile.aiReadinessScore}/10`);
    if (report.organizationProfile.summary) lines.push(report.organizationProfile.summary);
    lines.push("");

    if (report.organizationProfile.aiReadinessRationale) {
      lines.push(report.organizationProfile.aiReadinessRationale);
      lines.push("");
    }

    if (report.organizationProfile.keyStrengths.length > 0) {
      lines.push("Strengths:");
      report.organizationProfile.keyStrengths.forEach((s) => lines.push(`  + ${s}`));
      lines.push("");
    }

    if (report.organizationProfile.keyGaps.length > 0) {
      lines.push("Opportunities:");
      report.organizationProfile.keyGaps.forEach((g) => lines.push(`  > ${g}`));
      lines.push("");
    }
  }

  // Task Analysis
  if (report.taskAnalysis.length > 0) {
    section("TASK-BY-TASK ANALYSIS");
    report.taskAnalysis.forEach((task, i) => {
      lines.push(`${i + 1}. ${task.taskName} [${task.aiOpportunity.toUpperCase()}]`);
      lines.push(`   Department: ${task.department} | Complexity: ${task.complexity}`);
      if (task.currentProcess) lines.push(`   Current: ${task.currentProcess}`);
      lines.push(`   AI Approach: ${task.aiApproach}`);
      if (task.expectedImpact) lines.push(`   Impact: ${task.expectedImpact}`);
      if (task.estimatedTimeSaved) lines.push(`   Estimated time saved: ${task.estimatedTimeSaved}`);
      if (task.gettingStarted) lines.push(`   Quick Start: ${task.gettingStarted}`);
      if (task.starterPrompt) {
        lines.push(`   Starter Prompt: ${task.starterPrompt}`);
      }
      if (task.exampleTools && task.exampleTools.length > 0) {
        lines.push(`   Tools: ${task.exampleTools.map((t) => t.name).join(", ")}`);
      }
      lines.push("");
    });
  }

  // Tool Recommendations
  if (report.toolRecommendations.length > 0) {
    section("RECOMMENDED TOOLS & SERVICES");
    report.toolRecommendations.forEach((tool, i) => {
      const name = tool.toolName || tool.category;
      lines.push(`${i + 1}. ${name} [${tool.priorityTier}]`);
      lines.push(`   ${tool.purpose}`);
      lines.push(`   Expected Value: ${tool.expectedValue}`);
      if (tool.estimatedMonthlyCost) lines.push(`   Cost: ${tool.estimatedMonthlyCost}`);
      if (tool.whatItReplaces) lines.push(`   Replaces: ${tool.whatItReplaces}`);
      if (tool.firstTask) lines.push(`   Try First: ${tool.firstTask}`);
      if (tool.specificProducts && tool.specificProducts.length > 0) {
        lines.push(`   Products: ${tool.specificProducts.map((p) => `${p.name}${p.pricing ? ` (${p.pricing})` : ""}`).join(", ")}`);
      }
      if (tool.gettingStarted && tool.gettingStarted.length > 0) {
        lines.push("   Getting Started:");
        tool.gettingStarted.forEach((step, j) => lines.push(`     ${j + 1}. ${step}`));
      }
      if (tool.successKpis && tool.successKpis.length > 0) {
        lines.push(`   Measure Success: ${tool.successKpis.join("; ")}`);
      }
      lines.push("");
    });
  }

  // Implementation Roadmap
  if (report.phases.length) {
    section("IMPLEMENTATION ROADMAP");
    for (const data of report.phases) {
      if (data.timeframe) lines.push("", data.timeframe);
      if (data.objectives?.length) {
        lines.push("  Objectives:");
        data.objectives.forEach((obj) => lines.push(`    - ${obj}`));
      }
      if (data.actions?.length) {
        lines.push("  Actions:");
        data.actions.forEach((action) => {
          lines.push(`    [${action.priority}] ${action.title}: ${action.description}`);
          if (action.howTo) lines.push(`      How: ${action.howTo}`);
        });
      }
      if (data.expectedOutcomes && data.expectedOutcomes.length > 0) {
        lines.push(`  Outcomes: ${data.expectedOutcomes.join(". ")}`);
      }
      if (data.estimatedInvestment) {
        lines.push(`  Investment: ${data.estimatedInvestment}`);
      }
    }
    lines.push("");
  }

  // Risk Assessment
  if (report.riskAssessment) {
    section("RISK ASSESSMENT");
    if (report.riskAssessment.riskContextNote) {
      lines.push(report.riskAssessment.riskContextNote);
    }
    if (report.riskAssessment.overallRiskLevel) lines.push(`Overall Risk Level: ${report.riskAssessment.overallRiskLevel.toUpperCase()}`);
    lines.push("");

    if (report.riskAssessment.displacementRisk) {
      lines.push("Role Evolution:");
      lines.push(report.riskAssessment.displacementRisk);
      lines.push("");
    }

    if (report.riskAssessment.skillGaps?.length) {
      lines.push("Skills to Build:");
      report.riskAssessment.skillGaps.forEach((gap, i) => lines.push(`  ${i + 1}. ${gap}`));
      lines.push("");
    }

    if (report.riskAssessment.dataPrivacyConsiderations) {
      lines.push("Data Privacy:");
      lines.push(report.riskAssessment.dataPrivacyConsiderations);
      lines.push("");
    }

    if (report.riskAssessment.changeManagementNotes) {
      lines.push("Change Management:");
      lines.push(report.riskAssessment.changeManagementNotes);
      lines.push("");
    }

    if (report.riskAssessment.commonPitfalls && report.riskAssessment.commonPitfalls.length > 0) {
      lines.push("Common Pitfalls:");
      report.riskAssessment.commonPitfalls.forEach((p) => lines.push(`  ! ${p}`));
      lines.push("");
    }
  }

  // ROI Projections
  if (report.roiProjections.length > 0) {
    section("ROI PROJECTIONS");
    report.roiProjections.forEach((roi) => {
      if (roi.area) lines.push(roi.area);
      if (roi.currentCost) lines.push(`  Current Cost: ${roi.currentCost}`);
      if (roi.projectedSavings) lines.push(`  Projected Savings: ${roi.projectedSavings}`);
      if (roi.timeToValue) lines.push(`  Time to Value: ${roi.timeToValue}`);
      if (roi.confidence) lines.push(`  Confidence: ${roi.confidence}`);
      if (roi.calculationDetail) lines.push(roi.calculationDetail);
      if (roi.basis) lines.push(`  Basis: ${roi.basis}`);
      lines.push("");
    });
  }

  // Human Capabilities
  if (report.humanCapabilities && report.humanCapabilities.length > 0) {
    section("SKILLS THAT GROW WITH AI");
    report.humanCapabilities.forEach(cap => {
      const why = cap.whyItMatters || cap.whyAppreciating;
      lines.push(cap.appreciationScore ? `${cap.name} (${cap.appreciationScore}/10)` : cap.name);
      if (why) lines.push(`  Why it matters: ${why}`);
      if (cap.howToDevelop) lines.push(`  How to develop: ${cap.howToDevelop}`);
      lines.push("");
    });
  }

  if (report.furtherEvaluation.length > 0) {
    section("NEXT STEPS");
    report.furtherEvaluation.forEach((item, i) => {
      lines.push(`${i + 1}. ${item}`);
    });
    lines.push("");
  }

  // Your Inputs
  section("YOUR INPUTS");
  lines.push(`Organization: ${intake.organizationName}`);
  lines.push(`Industry: ${INDUSTRY_LABELS[intake.industry] || intake.industry}`);
  lines.push(`Size: ${COMPANY_SIZE_LABELS[intake.companySize] || intake.companySize}`);
  if (intake.assessmentScope) lines.push(`Scope: ${intake.assessmentScope.replace(/-/g, " ")}`);
  if (intake.jobTitle) lines.push(`Role: ${intake.jobTitle}`);
  if (intake.departmentName) lines.push(`Department: ${intake.departmentName}`);
  if (intake.currentAiUsage) lines.push(`AI Experience: ${AI_MATURITY_LABELS[intake.currentAiUsage] || intake.currentAiUsage}`);
  if (intake.primaryFunctions?.length) lines.push(`Key Functions: ${intake.primaryFunctions.join(", ")}`);
  if (intake.keyRoles?.length) lines.push(`Key Roles: ${intake.keyRoles.join(", ")}`);
  if (intake.currentTools?.length) lines.push(`Current Tools: ${intake.currentTools.join(", ")}`);
  if (intake.biggestChallenges?.length) lines.push(`Challenges: ${intake.biggestChallenges.join("; ")}`);
  if (intake.goals?.length) lines.push(`Goals: ${intake.goals.join("; ")}`);
  if (intake.teamDescription) {
    lines.push("");
    lines.push("Day-to-day description:");
    lines.push(intake.teamDescription);
  }
  if (intake.specificProblem) {
    lines.push("");
    lines.push("Specific problem to solve:");
    lines.push(intake.specificProblem);
  }
  if (intake.additionalContext) {
    lines.push("");
    lines.push("Additional context:");
    lines.push(intake.additionalContext);
  }
  lines.push("");

  // Disclaimer
  lines.push(hr);
  lines.push(exportNote);
  lines.push(hr);

  return lines.join("\n");
}
