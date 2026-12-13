import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { require as loadTsx } from "tsx/cjs/api";
import { flowFor, lossRate } from "./job-flow-data";

const { JobFlows, CompareFlows } = loadTsx("./JobFlows.tsx", import.meta.url);
const { default: EmployerEvidence } = loadTsx("./EmployerEvidence.tsx", import.meta.url);
beforeAll(() => { vi.stubGlobal("React", React); });
afterAll(() => { vi.unstubAllGlobals(); });

describe("employer evidence", () => {
  it("keeps firm-level task responses separate from employment and worker counts", () => {
    const html = renderToStaticMarkup(React.createElement(EmployerEvidence));
    expect(html).toContain("Each bar counts businesses using AI");
    for (const value of ["43.7%", "10.1%", "95.7%", "2.3%", "2.0%", "2.9 million"]) expect(html).toContain(value);
    expect(html).toContain("AI_Supplement_Table_2026.xlsx");
    expect(html).toContain("disp_08272026.htm");
  });

  it("renders gains, gross losses and net changes without claiming a cause", () => {
    const html = renderToStaticMarkup(React.createElement(JobFlows, { name: "Allegheny County", fips: "42003" }));
    for (const value of ["20,243", "27,523", "-7,280", "4.04%", "4.09%", "All causes", "Q3 2025", "Q3 2024"]) {
      expect(html).toContain(value);
    }
    expect(lossRate("42003")).toBe(4.04);
    expect(flowFor("42003")?.averageEmployment).toBe(681387);
    expect(lossRate("42")).toBe(4.18);
    expect(lossRate("4200")).toBeNull();
    expect(flowFor("constructor")).toBeUndefined();
  });

  it("does not invent estimates or comparisons where the quarter is missing", () => {
    const html = renderToStaticMarkup(React.createElement(JobFlows, { name: "Michigan", fips: "26" }));
    expect(html).toContain("No comparable private job counts");
    expect(html).not.toContain("%");
    const choices = [{ id: "42", name: "Pennsylvania" }, { id: "26", name: "Michigan" }];
    const compare = renderToStaticMarkup(React.createElement(CompareFlows, { id: "42", peer: "26", choices, onChange: () => {} }));
    expect(compare).not.toContain("Michigan");
    expect(compare).not.toContain("<table");
  });
});
