import { describe, expect, it } from "vitest";
import { buildChatContext } from "./context-builder";

describe("Gob evidence grounding", () => {
  it("separates the aggregate chart headline from measured job loss", async () => {
    const result = await buildChatContext("How many jobs have been lost from AI, and what is projected by 2030?");
    expect(result.relevantPredictionSlugs).toContain("overall-us-displacement");
    expect(result.systemPrompt).toContain("The retired legacy blend is not realized US job loss to date or a valid net forecast");
    expect(result.systemPrompt).toContain("Archive methodology: ARCHIVED");
    expect(result.systemPrompt).not.toContain("Blended chart estimate (not a measured outcome): 1.4 % of US jobs");
    expect(result.systemPrompt).toContain("not realized US job loss to date");
    expect(result.systemPrompt).toMatch(/type: (?:observed|projected); metric:/);
    expect(result.systemPrompt).not.toContain("~0% Measured US job loss");
  });

  it("provides the cohort, relative benchmark, vintage rules and source URL for first-job questions", async () => {
    const result = await buildChatContext("What does the 19% early-career employment gap mean for finding a first job?");
    expect(result.relevantPredictionSlugs).toContain("early-career-employment-decline");
    expect(result.systemPrompt).toContain("relative benchmark for ages 22–25");
    expect(result.systemPrompt).toContain("not headcount lost, percentage points, or a causal estimate");
    expect(result.systemPrompt).toContain("https://digitaleconomy.stanford.edu/");
  });

  it("gives occupation-specific next steps without treating group figures as individual risk", async () => {
    const result = await buildChatContext("Should someone avoid a career in graphic design?");
    expect(result.relevantPredictionSlugs).toContain("creative-industry-displacement");
    expect(result.systemPrompt).toContain("Never substitute an industry-wide figure for an individual's risk");
    expect(result.systemPrompt).toContain("[Task Visualizer](https://jobsdata.ai/task-visualizer)");
    expect(result.systemPrompt).not.toContain("response MUST include the AI Action Plan link");
  });
});
