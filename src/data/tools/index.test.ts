import { expect, it } from "vitest";
import { ALL_TOOLS, formatToolsForPrompt } from "./index";

it("dates each price and uses a newer plan check instead of an older catalog quote", () => {
  const seen = new Set<string>();
  for (const [sector, size] of [
    ["education", "11-50"], ["healthcare", "1-10"], ["nonprofit", "1-10"],
    ["accounting-finance", "1001-5000"], ["technology", "1-10"],
  ]) {
    const prompt = formatToolsForPrompt(sector, size);
    const lines = prompt.split("\n").filter(line => line.startsWith("- **"));
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      const tool = ALL_TOOLS.find(entry => line.startsWith(`- **${entry.priceCheck?.plan ?? entry.name}**`))!;
      expect(tool).toBeDefined();
      expect(line).toContain(`catalog checked ${tool.lastVerified}.`);
      const check = tool.priceCheck;
      if (!check) {
        expect(line).toContain(`Pricing recorded then: ${tool.pricingDetails}`);
        continue;
      }
      expect(line).toContain(`Plan terms checked ${check.date}. ${check.terms}`);
      expect(prompt).toContain(check.url);
      expect(line).not.toContain(tool.pricingDetails);
      seen.add(tool.id);
    }
  }
  expect(seen.size).toBeGreaterThan(0);
});

it("keeps partial plan checks tied to their vendor, terms and separate date", () => {
  for (const tool of ALL_TOOLS) {
    const check = tool.priceCheck;
    if (!check) continue;
    expect(new URL(check.url).protocol).toBe("https:");
    expect(new Date(check.date).toISOString().slice(0, 10)).toBe(check.date);
    expect(check.date >= tool.lastVerified).toBe(true);
    expect(check.terms.trim().length).toBeGreaterThan(0);
  }
});
