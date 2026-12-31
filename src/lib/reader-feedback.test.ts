import assert from "node:assert/strict";
import { test } from "vitest";
import { transitionReaderFeedback, feedbackReasons, type ReaderFeedbackState } from "./reader-feedback";

const empty: ReaderFeedbackState = { rating: null, reason: null };

test("one explicit useful vote and one optional reason; no identifiers or arbitrary values", () => {
  const vote = transitionReaderFeedback(empty, "careers", { type: "vote", rating: "helpful" })!;
  assert.deepEqual(vote.event, { name: "reader_feedback", props: { surface: "careers", rating: "helpful" } });
  assert.equal(transitionReaderFeedback(vote.state, "careers", { type: "vote", rating: "not_helpful" }), null);
  assert.equal(transitionReaderFeedback(vote.state, "careers", { type: "reason", reason: "hard_to_use" }), null);
  const reason = transitionReaderFeedback(vote.state, "careers", { type: "reason", reason: "next_step" })!;
  assert.deepEqual(reason.event, { name: "reader_feedback_reason", props: { surface: "careers", rating: "helpful", reason: "next_step" } });
  assert.equal(transitionReaderFeedback(reason.state, "careers", { type: "reason", reason: "clear_explanation" }), null);
});

test("a negative vote counts without an explanation; reasons stay bounded", () => {
  assert.equal(transitionReaderFeedback(empty, "research", { type: "reason", reason: "unclear" }), null);
  const vote = transitionReaderFeedback(empty, "research", { type: "vote", rating: "not_helpful" })!;
  assert.deepEqual(vote.event, { name: "reader_feedback", props: { surface: "research", rating: "not_helpful" } });
  assert.equal(vote.state.reason, null);
  assert.equal(feedbackReasons("not_helpful").length, 4);
  assert.equal(transitionReaderFeedback(vote.state, "research", { type: "reason", reason: "found_evidence" }), null);
  const choice = transitionReaderFeedback(vote.state, "research", { type: "reason", reason: "missing_evidence" })!;
  assert.deepEqual(choice.event, { name: "reader_feedback_reason", props: { surface: "research", rating: "not_helpful", reason: "missing_evidence" } });
});

test("unexpected client values do not create events", () => {
  assert.equal(transitionReaderFeedback(empty, "invalid" as never, { type: "vote", rating: "helpful" }), null);
  assert.equal(transitionReaderFeedback(empty, "research", { type: "vote", rating: "private text" as never }), null);
  const vote = transitionReaderFeedback(empty, "research", { type: "vote", rating: "not_helpful" })!;
  assert.equal(transitionReaderFeedback(vote.state, "research", { type: "reason", reason: "private text" as never }), null);
});
