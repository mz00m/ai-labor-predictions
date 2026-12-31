import assert from "node:assert/strict";
import { test } from "vitest";
import { filterSiteAnalytics } from "./site-analytics-privacy";
import { makeTaskJourney } from "./task-journey";

test("public analytics keeps the path but strips query strings and fragments", () => {
  assert.deepEqual(filterSiteAnalytics({ type: "pageview", url: "https://jobsdata.ai/task-visualizer?job=private-input#foo" }),
    { type: "pageview", url: "https://jobsdata.ai/task-visualizer" });
  assert.equal(filterSiteAnalytics({ type: "pageview", url: "https://preview.vercel.app/" }), null);
});
test("private assessment and internal URLs are not sent", () => {
  for (const url of ["/assessment/s/sample-token", "/assessment/report?id=sample-id", "/assessment%2Fs%2Fsample-token", "/kb", "/test/signal-strip"]) {
    assert.equal(filterSiteAnalytics({ type: "pageview", url }), null);
  }
  assert.equal(filterSiteAnalytics({ type: "event", url: "/assessment/s/sample-token" }), null);
  assert.equal(filterSiteAnalytics({ type: "event", url: "/assessment/progress?id=sample-id" })?.url, "https://jobsdata.ai/assessment");
});
test("a linked task visit emits only one outcome; direct visits emit none", () => {
  const events: string[][] = [];
  const journey = makeTaskJourney((...event) => events.push(event));
  journey.finish("job_opened");
  journey.begin("home");
  journey.finish("job_opened");
  journey.finish("left_without_opening");
  journey.begin("creative-displacement");
  journey.finish("left_without_opening");
  assert.deepEqual(events, [["home", "job_opened"], ["creative-displacement", "left_without_opening"]]);
});

test("public feedback events keep only the broad page section; pageviews are unchanged", () => {
  assert.equal(filterSiteAnalytics({ type: "event", url: "/jobs/medical-specialist?job=private#tasks" })?.url, "https://jobsdata.ai/jobs");
  assert.equal(filterSiteAnalytics({ type: "event", url: "/predictions/early-career-employment-decline?search=private" })?.url, "https://jobsdata.ai/predictions");
  assert.equal(filterSiteAnalytics({ type: "event", url: "/task-visualizer?job=private" })?.url, "https://jobsdata.ai/task-visualizer");
  assert.equal(filterSiteAnalytics({ type: "pageview", url: "/jobs/medical-specialist" })?.url, "https://jobsdata.ai/jobs/medical-specialist");
  assert.equal(filterSiteAnalytics({ type: "event", url: "/scorecard/physicians" })?.url, "https://jobsdata.ai/scorecard/physicians");
  assert.equal(filterSiteAnalytics({ type: "event", url: "/scorecard/foo%2Fbar" })?.url, "https://jobsdata.ai/scorecard/foo%2Fbar");
});
