import { describe, expect, it } from "vitest";
import { getVerifiedExplanation } from "./verified-explanations";

describe("verified chart explanations", () => {
  it("states the denominator and data vintage for the 19% gap", () => {
    const answer = getVerifiedExplanation("What does the 19% early-career employment gap mean?");
    expect(answer).toContain("100 jobs expected");
    expect(answer).toContain("there were 81");
    expect(answer).toContain("ages 22 to 25");
    expect(answer).toContain("can’t tell us how much of the gap AI caused");
    expect(answer).toContain("through June 2026");
    expect(answer).toContain("same pace");
    expect(answer).toContain("least-exposed jobs");
  });
  it("keeps the 1.4% blended chart figure separate from measured job loss", () => {
    const answer = getVerifiedExplanation("How much U.S. job loss from AI has actually happened, and what does the site's 1.4% number mean for 2030?");
    expect(answer).toContain("don’t know how many U.S. jobs AI has replaced");
    expect(answer).toContain("retired the 1.4% figure");
  });
  it("does not intercept unrelated percentages or role questions", () => {
    expect(getVerifiedExplanation("What does a 19% decrease in software wages mean?")).toBeUndefined();
    expect(getVerifiedExplanation("Should a college student rule out graphic design?")).toBeUndefined();
    expect(getVerifiedExplanation("What does the 19% early-career gap mean for my job?")).toBeUndefined();
  });
});
