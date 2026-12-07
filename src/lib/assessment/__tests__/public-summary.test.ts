import { describe, expect, it } from "vitest";
import { computeHeadline, formatHeadlineRange } from "../headline";
import { toPublicReport } from "../public-report";
import type { Assessment, AssessmentReport, TaskAnalysis } from "../types";

function fixture(): Assessment {
  const task = {
    taskName: "Draft a FAQ",
    department: "private department",
    currentProcess: "private current process",
    aiApproach: "private approach",
    expectedImpact: "private impact",
    aiOpportunity: "high",
    complexity: "simple",
    estimatedTimeSaved: "2 hrs/week",
    starterPrompt: "private prompt",
  } satisfies TaskAnalysis;
  return {
    createdAt: "2026-12-06T00:00:00Z",
    intake: {
      organizationName: "Sample Studio",
      industry: "technology",
      email: "hidden@example.com",
      uploadedFiles: [{ name: "private-file.pdf" }],
      jobTitle: "private job title",
    },
    report: {
      executiveSummary: "A sample report. Contact hidden@example.com to ask about it.",
      organizationProfile: { aiReadinessScore: 4, summary: "private profile" },
      quickWins: [{ title: "Try a pilot", description: "Use a public example", impact: "high", timeToImplement: "30 minutes", toolSuggestion: "private tool" }],
      taskAnalysis: [task],
      implementationRoadmap: { internal: "private roadmap" },
      riskAssessment: { internal: "private risks" },
      humanCapabilities: [{ name: "Judgment", rationale: "private rationale" }],
    },
  } as unknown as Assessment;
}

describe("assessment sharing projection", () => {
  it("includes only the summary corresponding to visible public fields", () => {
    const projected = toPublicReport(fixture())!;
    expect(projected.organizationName).toBe("Sample Studio");
    expect(projected.tasks[0]).toEqual({
      taskName: "Draft a FAQ", aiOpportunity: "high", estimatedTimeSaved: "2 hrs/week",
    });
    expect(projected.skillNames).toEqual(["Judgment"]);
    expect(JSON.stringify(projected)).not.toMatch(/hidden@example.com|private[ -]/);
  });

  it("caps lists even for unusually large private reports", () => {
    const record = fixture();
    record.report!.taskAnalysis = Array.from({ length: 20 }, () => record.report!.taskAnalysis[0]);
    expect(toPublicReport(record)?.tasks).toHaveLength(12);
  });
});

describe("assessment headline", () => {
  it("does not invent a wider range from a point estimate", () => {
    const headline = computeHeadline(fixture().report as AssessmentReport)!;
    expect([headline.low, headline.high]).toEqual([2, 2]);
    expect(formatHeadlineRange(headline)).toBe("≈2");
    expect(headline.qualifier).toContain("not measured");
  });

  it("omits a weekly headline when the estimate would round to zero", () => {
    const { report } = fixture();
    report!.taskAnalysis[0].estimatedTimeSaved = "15 mins/week";
    expect(computeHeadline(report!)).toBeNull();
  });
});
