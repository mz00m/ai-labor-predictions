import { trackEvent } from "./analytics";

export type TaskEntryPlacement = "home" | "overall-displacement" | "creative-displacement";
export type TaskJourneyOutcome = "job_opened" | "left_without_opening";

export function makeTaskJourney(emit: (placement: TaskEntryPlacement, outcome: TaskJourneyOutcome) => void) {
  let entry: TaskEntryPlacement | null = null;
  return {
    begin(placement: TaskEntryPlacement) {
      entry = placement;
    },
    finish(outcome: TaskJourneyOutcome) {
      if (!entry) return;
      const placement = entry;
      entry = null;
      emit(placement, outcome);
    },
  };
}

// Same-tab, in-memory handoff only. One event instead of the previous link click.
export const taskJourney = makeTaskJourney((placement, outcome) =>
  trackEvent("task_explorer_journey", { placement, outcome })
);
