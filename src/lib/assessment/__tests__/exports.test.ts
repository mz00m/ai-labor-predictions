import { describe, expect, it } from "vitest";
import { generatePdf } from "../pdf-generator";
import { generateTextExport } from "../text-export";
import { TEST_PERSONAS } from "../test-personas";
import { Step1ProfileSchema, Step3ToolsOnlySchema, Step3RoadmapSchema, Step4RisksSchema } from "../schemas";
import type { AssessmentReport } from "../types";

const intake = TEST_PERSONAS[0].intake;
const automatic: Partial<AssessmentReport> = {
  ...Step1ProfileSchema.parse({
    executiveSummary: "Compare two drafts",
    quickWins: [{ title: "First exercise", description: "Use a public example", toolSuggestion: "Use the demo editor" }],
  }),
  taskAnalysis: [{
    taskName: "Check a draft", aiApproach: "Review edits", aiOpportunity: "high", complexity: "simple",
    department: "Editing", currentProcess: "Read a draft", expectedImpact: "Time to review",
  }],
  ...Step3ToolsOnlySchema.parse({
    toolRecommendations: [
      { toolName: "Trial editor", recommendationTier: "start-here" },
      { toolName: "Second editor" },
    ],
  }),
};
const roadmap = Step3RoadmapSchema.parse({
  implementationRoadmap: {
    immediate: {
      timeframe: "This month",
      actions: [{ title: "Pilot the template", owner: "Editor", priority: "high", description: "Compare samples" }],
    },
    mediumTerm: { timeframe: "Later", objectives: ["Collect feedback"], expectedOutcomes: ["Better accuracy"] },
  },
});
const risks = Step4RisksSchema.parse({
  riskAssessment: { displacementRisk: "Review the output" },
  humanCapabilities: [{ name: "Judgment", whyAppreciating: "Check exceptions" }],
});

function documents(report: Partial<AssessmentReport>) {
  const text = generateTextExport(intake, report);
  const sections = Array.from(text.matchAll(/^(\d+)\. .+\n─{40}$/gm));
  expect(sections.length).toBeGreaterThanOrEqual(2);
  sections.forEach(([_, number], index) => expect(Number(number)).toBe(index + 1));
  const pdf = Buffer.from(generatePdf(intake, report, true)).toString("latin1");
  expect(pdf.startsWith("%PDF-")).toBe(true);
  return [text, pdf];
}

describe("assessment downloads", () => {
  it("keeps the end of long tasks and review instructions in a multipage PDF", () => {
    const task = automatic.taskAnalysis![0];
    const [, pdf] = documents({
      ...automatic,
      taskAnalysis: [
        {
          ...task,
          taskName: "Verify edited drafts ".repeat(18) + "NameEnd",
          department: "Regional editorial services ".repeat(12) + "DeptEnd",
          aiApproach: "Check the draft against each public source. ".repeat(320) + "ReviewEnd",
        },
        { ...task, taskName: "FinalTask" },
      ],
    });
    for (const marker of ["NameEnd", "DeptEnd", "ReviewEnd", "FinalTask"]) {
      expect(pdf.split(marker)).toHaveLength(2);
    }
    expect(pdf).toContain("Task 1 continued");
    expect(pdf.indexOf("ReviewEnd")).toBeLessThan(pdf.indexOf("FinalTask"));
  });

  for (let mask = 0; mask < 8; mask++) {
    it(`exports only saved sections for optional step mask ${mask}`, () => {
      const report: Partial<AssessmentReport> = {
        ...automatic,
        ...(mask & 1 ? roadmap : {}),
        ...(mask & 2 ? risks : {}),
        ...(mask & 4 ? { roiProjections: [{
          area: "Editing", currentCost: "$50", projectedSavings: "-$10 to $25 minus fees",
          timeToValue: "Two months", confidence: "low", basis: "Time diaries",
        }] } : {}),
      };
      for (const file of documents(report)) {
        expect(file).toContain("First exercise");
        expect(file).toContain("Use the demo editor");
        expect(file).toContain("Check a draft");
        expect(file).toContain("Trial editor");
        expect(file).toContain("Second editor");
        expect(file.includes("Pilot the template")).toBe(Boolean(mask & 1));
        expect(file.includes("Collect feedback")).toBe(Boolean(mask & 1));
        expect(file.includes("Better accuracy")).toBe(Boolean(mask & 1));
        expect(file.includes("Review the output")).toBe(Boolean(mask & 2));
        expect(file.includes("Check exceptions")).toBe(Boolean(mask & 2));
        expect(file.match(/Judgment/g) ?? []).toHaveLength(mask & 2 ? 1 : 0);
        expect(file.includes("-$10 to $25 minus fees")).toBe(Boolean(mask & 4));
        expect(file).not.toMatch(/\bundefined\b|\bNaN\b|0 ROI projections|discarded after analysis/);
      }
    });
  }

  it("does not add default scores, risk levels or empty roadmap phases to a partial plan", () => {
    for (const file of documents({
      executiveSummary: "A partial plan",
      ...Step3RoadmapSchema.parse({}),
      ...Step4RisksSchema.parse({}),
    })) {
      expect(file).toContain("A partial plan");
      expect(file).not.toMatch(/moderate|implementation roadmap|risk assessment|Score: 0|3-phase|\bundefined\b/i);
    }
  });

  it("retains negative estimates and inequality directions with built-in PDF fonts", () => {
    const [text, pdf] = documents({
      roiProjections: [{
        area: "Trial", currentCost: "≤ $100", projectedSavings: "−$25 per month",
        timeToValue: "≥ 6 months", confidence: "low", basis: "Partial savings",
      }],
    });
    expect(text).toContain("−$25 per month");
    expect(pdf).toContain("-$25 per month");
    expect(pdf).toContain("<= $100");
    expect(pdf).toContain(">= 6 months");
  });

  it("keeps saved costs and explanations when a legacy report lacks projections or scores", () => {
    const report = {
      riskAssessment: { ...risks.riskAssessment, dimensionScores: { technicalExposure: 0 } },
      roiProjections: [{ currentCost: "$100", calculationDetail: "Two invoices" }],
    } as unknown as Partial<AssessmentReport>;
    for (const file of documents(report)) {
      expect(file).toContain("$100");
      expect(file).toContain("Two invoices");
      expect(file).not.toMatch(/Projected Savings:|\bundefined\b|\bNaN\b/i);
    }
  });
});
