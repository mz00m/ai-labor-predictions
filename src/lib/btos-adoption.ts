import type { Prediction } from "./types";

export const BTOS_SLUG = "ai-adoption-rate";
// First broader wording was collected from Nov. 17, 2025; that cycle’s
// earlier reference period ends Nov. 16. Do not connect the narrow series.
export const BTOS_ANY_FUNCTION_FIRST = "2025-11-16";
export function comparableHistory(prediction: Prediction) {
  return prediction.slug === BTOS_SLUG
    ? prediction.history.filter((point) => point.date >= BTOS_ANY_FUNCTION_FIRST)
    : prediction.history;
}
