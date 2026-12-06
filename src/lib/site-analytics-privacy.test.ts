import assert from "node:assert/strict";
import { test } from "node:test";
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
