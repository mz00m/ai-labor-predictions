import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { profiles } from "@/lib/occupation-profile-data";
import { occupationOutcomes } from "@/lib/occupation-activity";
import displaced from "@/data/risk/displaced-workers.json";
import { require as loadTsx } from "tsx/cjs/api";
import { taskExample } from "./taskExamples";

// The app preserves JSX for Next.js. Load server components through tsx in node tests.
const { default: OccupationSlugPage } = loadTsx("./OccupationSlugPage.tsx", import.meta.url);
const { default: WorkContext } = loadTsx("./WorkContext.tsx", import.meta.url);

beforeAll(() => { vi.stubGlobal("React", React); });
afterAll(() => { vi.unstubAllGlobals(); });

function profileHtml(slug: string) {
  return renderToStaticMarkup(React.createElement(OccupationSlugPage, { profile: profiles.get(slug)! }));
}

describe("Occupation evidence", () => {
  it("links illustrations only to activities in the source profile", () => {
    for (const [slug, { occupation, rating }] of profiles) {
      const illustration = taskExample(occupation);
      if (rating) {
        expect(occupation.tasks.map(task => task.name), slug).toContain(illustration?.activity);
        expect(illustration?.assistance, slug).toBeTruthy();
        expect(illustration?.human, slug).toBeTruthy();
      }
    }
  });

  it("separates a nurse's task and score from the much broader U.S. displacement group", () => {
    const slug = "registered-nurses";
    const html = profileHtml(slug);
    const rating = profiles.get(slug)!.rating!;
    const group = displaced.groups.careEducation;
    expect(html).toContain(occupationOutcomes[rating.archetype]);
    expect(html).toContain(rating.scores.netRisk100 + "/100");
    expect(html).toContain("Draft a shift summary");
    expect(html).toContain("patient’s condition");
    expect(html).toContain("healthcare and education occupations");
    expect(html).toContain(group.abolished.toLocaleString("en-US") + " people");
    expect(html).toContain("±" + group.abolishedMoe90.toLocaleString("en-US"));
    expect(html).toContain("can’t tell us how many of those cuts involved AI");
    expect(html).toContain("/map#employer-evidence");
    expect(html).toContain("96%");
    expect(html).toContain("Workers · 2021 · 34 responses");
  });

  it("keeps hourly pay and missing earnings separate from the score inputs", () => {
    const actors = profileHtml("actors");
    expect(actors).toContain("$29.05/hr median pay");
    expect(actors).toContain("2,080 paid hours");
    expect(actors).not.toContain("$60,424");
    expect(profileHtml("fishers-and-related-fishing-workers")).not.toContain("$0");
  });

  it("pairs a flagged title with a concrete example of close contact and keeps the model score", () => {
    const html = profileHtml("speech-language-pathologists");
    expect(html).toContain(occupationOutcomes["automation-risk"]);
    expect(html).toContain("52/100");
    expect(html).toContain("Draft a progress note");
    expect(html).toContain("98% of responses described working within arm’s reach");
    expect(html).toContain('href="#work-context"');
  });

  it("shows real zeroes, individual missing values and suppressed work settings separately", () => {
    const context = (slug: string) => renderToStaticMarkup(React.createElement(WorkContext, { slug }));
    expect(context("accountants-and-auditors")).toContain(">0%<");
    expect(context("accountants-and-auditors")).toContain("Occupation experts");
    expect(context("software-developers")).toContain("Limited data");
    expect(context("physicians-and-surgeons")).toContain("cover too few jobs");
  });

  it("avoids borrowing a task score for unrated jobs or a loss count for ambiguous matches", () => {
    const unscored = profileHtml("teacher-assistants");
    expect(unscored).not.toContain("What AI could help do");
    expect(unscored).not.toContain("Five-factor score");
    expect(unscored).toContain("healthcare and education occupations");
    const mixed = profileHtml("library-technicians-and-assistants");
    expect(mixed).toContain("spans several job groups");
    expect(mixed).not.toContain("reported-losses");
    expect(profileHtml("military-careers")).not.toContain("reported-losses");
  });
});
