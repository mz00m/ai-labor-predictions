export const COMPARE_LIMIT = 4;

/** Match shared-link selections to known slugs, preserving order. */
export function parseCompareSlugs(value: string | null, valid: ReadonlySet<string>): string[] {
  return [...new Set((value ?? "").split(","))]
    .filter((slug) => valid.has(slug))
    .slice(0, COMPARE_LIMIT);
}
