/** Read-only selection for shared-preview maintenance. Never remove branches here. */
export const sharedPreviewRef = "dot/dec-2026-stewardship";
export const persistentPreview = `preview/${sharedPreviewRef}`;
const prefix = "preview/";
const graceMs = 6 * 60 * 60 * 1000;

export interface PreviewBranch {
  id: string;
  name: string;
  default?: boolean;
  primary?: boolean;
  protected?: boolean;
  parent_id?: string | null;
  created_at: string;
}

export function previewReview(
  branches: PreviewBranch[],
  openRefs: ReadonlySet<string>,
  now: number,
  targetRef?: string,
) {
  const parents = new Set(branches.map((branch) => branch.parent_id));
  return branches.flatMap((branch) => {
    if (!branch.name.startsWith(prefix) ||
        (targetRef !== undefined && branch.name !== prefix + targetRef)) return [];
    const age = now - Date.parse(branch.created_at);
    const why = branch.name === persistentPreview ? "shared persistent preview"
      : branch.default || branch.primary || branch.protected ? "protected/default"
      : parents.has(branch.id) ? "has descendants"
      : openRefs.has(branch.name.slice(prefix.length)) ? "referenced by open PR"
      : Number.isFinite(age) && age >= graceMs ? "review required"
      : "new or unknown age";
    return [{ id: branch.id, name: branch.name, why }];
  });
}

/** Include every existing branch, even archived ones, in quota pressure. */
export function branchCapacity(count: number, limit: number = 10) {
  if (!Number.isSafeInteger(count) || count < 0 ||
      !Number.isSafeInteger(limit) || limit < 1) throw new Error("Invalid branch capacity");
  const ratio = count / limit;
  return { count, limit, available: Math.max(0, limit - count),
    severity: ratio >= 0.9 ? "critical" : ratio >= 0.7 ? "warning" : "healthy" } as const;
}
