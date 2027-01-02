// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { jobOutlook } from "@/lib/job-outlook";
import { profiles } from "@/lib/occupation-profile-data";
import Outlook from "./Outlook";
import OutlookWeek from "./OutlookWeek";

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

function checkWeek(total: string, software: string, robots: string) {
  const selected = host.querySelector('button[aria-pressed="true"]')!;
  expect(selected.textContent).toContain(total + " saved per week");
  const legend = host.querySelector('[aria-live="polite"]')!;
  expect(legend.textContent).toContain("Software " + software);
  expect(legend.textContent).toContain("Robots " + robots);
  expect(legend.nextElementSibling?.textContent).toBe("Totals use unrounded figures.");
  expect(legend.nextElementSibling?.closest("details")).toBeNull();
}

function checkAssumptions() {
  const chart = host.querySelector('[role="group"][aria-label="Choose a year to see an example"]')!;
  const note = host.querySelector(`#${chart.getAttribute("aria-describedby")}`)!;
  expect(note.textContent).toContain("Time savings are based on assumed task hours, not measured or guaranteed.");
  expect(note.closest("details")).toBeNull();
}

describe("OutlookWeek scenario assumptions", () => {
  it.each([
    "teacher-assistants",
    "home-health-aides-and-personal-care-aides",
    "electricians",
    "gaming-services-occupations",
  ])("keeps the assumption note visible on the %s outlook", async slug => {
    await act(async () => root.render(<Outlook slug={slug} />));
    checkAssumptions();
    expect(host.querySelectorAll("details[open]")).toHaveLength(0);

    const scenario = host.querySelector("select")!;
    await act(async () => {
      scenario.value = "fast";
      scenario.dispatchEvent(new Event("change", { bubbles: true }));
      host.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')[1].click();
    });
    checkAssumptions();
    expect(host.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')[1].getAttribute("aria-pressed")).toBe("true");
  });
});

describe("OutlookWeek rounding", () => {
  it.each([
    ["electricians", "1.7 h", "1.5 h", "0.3 h"],
    ["construction-laborers-and-helpers", "3.3 h", "2.9 h", "0.3 h"],
  ])("explains independent rounding on %s", async (slug, total, software, robots) => {
    await act(async () => root.render(<OutlookWeek model={jobOutlook(profiles.get(slug)!.occupation)} />));
    checkWeek(total, software, robots);
    const scenario = host.querySelector("select")!;
    await act(async () => {
      scenario.value = "fast";
      scenario.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(host.textContent).toContain("Totals use unrounded figures.");
    expect(host.querySelector('button[aria-pressed="true"]')).toBeTruthy();
    const slider = host.querySelector<HTMLInputElement>('input[aria-label="Weekly hours software could handle"]')!;
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    await act(async () => {
      setValue.call(slider, "0");
      slider.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(host.textContent).toContain("Your example week");
    expect(host.querySelector('[aria-live="polite"]')!.textContent).toContain("Software 0 h");
  });

  it("preserves zero and tiny positive values instead of displaying them as zero", async () => {
    const model = jobOutlook(profiles.get("electricians")!.occupation);
    model.week = { ...model.week, digital: 1, physical: 0 };
    model.scenarios = model.scenarios.map(scenario => ({
      ...scenario,
      points: scenario.points.map(point => ({ ...point, digital: .04, physical: 0 })),
    }));
    await act(async () => root.render(<OutlookWeek model={model} />));
    checkWeek("<0.1 h", "<0.1 h", "0 h");
  });
});
