/** A token grants access to this summary only, not the private report. */
import { computeHeadline, type Headline } from "./headline";
import { stripPii } from "./pii-strip";
import type { Assessment, AssessmentIntake, QuickWin, TaskAnalysis } from "./types";

export interface PublicSharedReport {
  organizationName: string;
  industry: AssessmentIntake["industry"];
  createdAt: string;
  headline: Headline | null;
  executiveSummary: string;
  quickWins: Pick<QuickWin, "title" | "description" | "timeToImplement">[];
  tasks: Pick<TaskAnalysis, "taskName" | "aiOpportunity" | "estimatedTimeSaved">[];
  skillNames: string[];
}

const OPPORTUNITY_ORDER = { high: 0, medium: 1, low: 2 } as const;
const scrub = (value: string) => stripPii(value).cleanedText;

export function toPublicReport(assessment: Assessment): PublicSharedReport | null {
  const { intake, report } = assessment;
  if (!report || !intake) return null;

  return {
    organizationName: scrub(intake.organizationName),
    industry: intake.industry,
    createdAt: assessment.createdAt,
    headline: computeHeadline(report),
    executiveSummary: scrub(report.executiveSummary || ""),
    quickWins: (report.quickWins ?? []).slice(0, 4).map(({ title, description, timeToImplement }) => ({
      title: scrub(title), description: scrub(description), timeToImplement: scrub(timeToImplement || ""),
    })),
    tasks: [...(report.taskAnalysis ?? [])]
      .sort((a, b) => OPPORTUNITY_ORDER[a.aiOpportunity] - OPPORTUNITY_ORDER[b.aiOpportunity])
      .slice(0, 12)
      .map(({ taskName, aiOpportunity, estimatedTimeSaved }) => ({
        taskName: scrub(taskName), aiOpportunity, estimatedTimeSaved: estimatedTimeSaved ? scrub(estimatedTimeSaved) : undefined,
      })),
    skillNames: (report.humanCapabilities ?? []).slice(0, 8).map(({ name }) => scrub(name)),
  };
}
