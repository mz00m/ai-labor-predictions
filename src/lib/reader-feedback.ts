/**
 * Public, voluntary reader feedback. No text, identifiers, per-job values,
 * search terms or persistent storage; at most one vote and one optional
 * reason per mounted prompt.
 */
const surfaces = ["research", "charts", "careers", "tasks", "places"] as const;
export type ReaderFeedbackSurface = (typeof surfaces)[number];
export type ReaderFeedbackRating = "helpful" | "not_helpful";

const helpful = [
  { value: "clear_explanation", label: "Clear explanation" },
  { value: "found_evidence", label: "Found useful evidence" },
  { value: "next_step", label: "Useful next step" },
  { value: "easy_to_use", label: "Easy to use" },
] as const;

const notHelpful = [
  { value: "unclear", label: "Hard to understand" },
  { value: "missing_evidence", label: "Missing information" },
  { value: "outdated", label: "Seems out of date" },
  { value: "hard_to_use", label: "Hard to use" },
] as const;

export type ReaderFeedbackReason = (typeof helpful | typeof notHelpful)[number]["value"];
export type ReaderFeedbackState = { rating: ReaderFeedbackRating | null; reason: ReaderFeedbackReason | null };
export type ReaderFeedbackAction = { type: "vote"; rating: ReaderFeedbackRating } | { type: "reason"; reason: ReaderFeedbackReason };

export type ReaderFeedbackEvent =
  | { name: "reader_feedback"; props: { surface: ReaderFeedbackSurface; rating: ReaderFeedbackRating } }
  | { name: "reader_feedback_reason"; props: { surface: ReaderFeedbackSurface; rating: ReaderFeedbackRating; reason: ReaderFeedbackReason } };

export function feedbackReasons(rating: ReaderFeedbackRating) {
  return rating === "helpful" ? helpful : notHelpful;
}

export function transitionReaderFeedback(
  state: ReaderFeedbackState,
  surface: ReaderFeedbackSurface,
  action: ReaderFeedbackAction,
): { state: ReaderFeedbackState; event: ReaderFeedbackEvent } | null {
  if (!surfaces.includes(surface)) return null;
  if (action.type === "vote") {
    if (state.rating || (action.rating !== "helpful" && action.rating !== "not_helpful")) return null;
    return {
      state: { rating: action.rating, reason: null },
      event: { name: "reader_feedback", props: { surface, rating: action.rating } },
    };
  }
  if (action.type !== "reason" || !state.rating || state.reason || !feedbackReasons(state.rating).some(({ value }) => value === action.reason)) return null;
  return {
    state: { rating: state.rating, reason: action.reason },
    event: { name: "reader_feedback_reason", props: { surface, rating: state.rating, reason: action.reason } },
  };
}

/** Custom events use only broad public sections, not a selected job/chart slug.
 * Vercel's beforeSend callback supplies URL/type, not the custom event name.
 * Pageview paths and scorecard-specific existing events are unchanged.
 */
export function publicFeedbackEventPath(path: string): string {
  if (/^\/jobs\/[a-z0-9-]+\/?$/.test(path)) return "/jobs";
  if (/^\/predictions\/[a-z0-9-]+\/?$/.test(path)) return "/predictions";
  return path;
}
