import { expect, it } from "vitest";
import { ALL_TOOLS, formatToolsForPrompt } from "./index";

it("attaches the catalog check date to each price supplied for action plans", () => {
  const lines = formatToolsForPrompt("education", "11-50")
    .split("\n").filter(line => line.startsWith("- **"));
  expect(lines.length).toBeGreaterThan(0);
  for (const line of lines) {
    const tool = ALL_TOOLS.find(entry => line.startsWith(`- **${entry.name}**`));
    expect(tool).toBeDefined();
    expect(line).toContain(`catalog checked ${tool!.lastVerified}. Pricing recorded then: ${tool!.pricingDetails}`);
  }
});
