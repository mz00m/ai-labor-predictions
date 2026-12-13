import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { require as loadTsx } from "tsx/cjs/api";
import { flowFor, lossRate, flowRate, firmsFor } from "./job-flow-data";

const { JobFlows, CompareFlows, LocalGrowth } = loadTsx("./JobFlows.tsx", import.meta.url);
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

  it("shows local growth in the default view and keeps hires distinct from new jobs", () => {
    const summary = renderToStaticMarkup(React.createElement(LocalGrowth, { fips: "42003", onSelect: () => {} }));
    for (const value of ["20,243", "27,523", "-7,280", "93,657", "1,544", "March 2023", "Q3 2025"]) {
      expect(summary).toContain(value);
    }
    const html = renderToStaticMarkup(React.createElement(JobFlows, { name: "Allegheny County", fips: "42003", metric: "newFirms" }));
    for (const value of ["8,370", "23,471", "6.58%", "95,137", "93,657", "Census Business Dynamics Statistics"]) {
      expect(html).toContain(value);
    }
    expect(flowRate("42003", "hiring")).toBe(13.75);
    expect(flowRate("42003", "jobGain")).toBe(2.97);
    expect(firmsFor("42")).toMatchObject({ firms: 14288, total: 211009, jobs: 70042 });
    expect(firmsFor("constructor")).toBeUndefined();
  });

  it("keeps each layer independent when only some figures are published", () => {
    expect(flowRate("31005", "hiring")).toBeNull();
    expect(flowRate("31005", "jobGain")).toBe(2.94);
    expect(flowRate("02013", "newFirms")).toBe(0);
    expect(flowRate("02013", "newFirms", true)).toBeNull();
    expect(flowRate("02013", "jobGain")).toBeNull();
    expect(flowRate("13265", "newFirms")).toBeNull();
    const choices = [{ id: "42", name: "Pennsylvania" }, { id: "26", name: "Michigan" }];
    const compare = renderToStaticMarkup(React.createElement(CompareFlows, {
      id: "42", peer: "26", choices, metric: "newFirms", onChange: () => {},
    }));
    expect(compare).toContain("Michigan");
    expect(compare).toContain("7.58%");
    expect(compare).toContain("Mar 2022");
    expect(compare).not.toContain("Q3");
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
