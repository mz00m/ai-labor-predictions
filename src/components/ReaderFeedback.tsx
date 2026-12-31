"use client";

import { useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import {
  feedbackReasons,
  transitionReaderFeedback,
  type ReaderFeedbackAction,
  type ReaderFeedbackState,
  type ReaderFeedbackSurface,
} from "@/lib/reader-feedback";

const prompts: Record<ReaderFeedbackSurface, string> = {
  research: "Did you find useful research?",
  charts: "Was this evidence useful?",
  careers: "Was this career guide useful?",
  tasks: "Was this task explorer useful?",
  places: "Was this local view useful?",
};

const buttonClasses = "min-h-11 rounded-md border px-3 py-1.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

function choiceStyle(selected: boolean, locked: boolean) {
  return selected
    ? "border-[var(--accent)] bg-[var(--accent-light)] text-accent-text"
    : locked
      ? "border-card text-[var(--muted)]"
      : "border-card text-[var(--heading)] hover:border-[var(--accent)] hover:bg-[var(--accent-light)]";
}

/** One inline prompt. State lives in this mounted component only; no effect,
 * storage, form submission or event on page load.
 */
export default function ReaderFeedback({ surface, className = "mt-6" }: {
  surface: ReaderFeedbackSurface;
  className?: string;
}) {
  const [view, setView] = useState<ReaderFeedbackState>({ rating: null, reason: null });
  const current = useRef(view);

  function respond(action: ReaderFeedbackAction) {
    const next = transitionReaderFeedback(current.current, surface, action);
    if (!next) return;
    current.current = next.state;
    setView(next.state);
    // Each event follows an explicit click; a rejected or blocked analytics
    // request never affects the user's reading flow.
    if (next.event.name === "reader_feedback") {
      trackEvent(next.event.name, next.event.props);
    } else {
      trackEvent(next.event.name, next.event.props);
    }
  }

  return (
    <aside aria-label="Optional page feedback" className={`${className} border-t border-card py-2.5 text-sm text-[var(--muted)]`}>
      <div role="group" aria-label={prompts[surface]} className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="font-medium text-[var(--heading)]">{prompts[surface]}</span>
        {([["helpful", "Yes"], ["not_helpful", "Not yet"]] as const).map(([rating, label]) => (
          <button
            key={rating}
            type="button"
            aria-pressed={view.rating === rating}
            aria-disabled={Boolean(view.rating)}
            onClick={() => respond({ type: "vote", rating })}
            className={`${buttonClasses} ${choiceStyle(view.rating === rating, Boolean(view.rating))}`}
          >
            {label}
          </button>
        ))}
      </div>
      <p role="status" className={view.rating ? "mt-2" : "sr-only"}>
        {view.rating ? "Thanks for helping us improve JobsData." : ""}
      </p>
      {view.rating && (
        <div role="group" aria-label="Optional feedback reason" className="mt-2 flex flex-wrap items-center gap-2">
          <span>{view.rating === "helpful" ? "What helped?" : "What could be better?"} (optional)</span>
          {feedbackReasons(view.rating).map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={view.reason === value}
              aria-disabled={Boolean(view.reason)}
              onClick={() => respond({ type: "reason", reason: value })}
              className={`${buttonClasses} ${choiceStyle(view.reason === value, Boolean(view.reason))}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}
