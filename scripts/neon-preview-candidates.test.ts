import { expect, it } from "vitest";
import { persistentPreview, previewReview, sharedPreviewRef } from "./neon-preview-candidates";

const now = Date.parse("2026-12-06T22:00:00Z");
const old = "2026-12-01T15:00:00Z";
const rows = [
  { id:"persistent", name:persistentPreview, created_at:old },
  { id:"live", name:"preview/active-pr", created_at:old },
  { id:"parent", name:"preview/parent", created_at:old },
  { id:"child", name:"scratch", parent_id:"parent", created_at:old },
  { id:"default", name:"preview/default", created_at:old, default:true },
  { id:"missing", name:"preview/missing", created_at:"unknown" },
  { id:"new", name:"preview/new", created_at:new Date(now - 600).toISOString() },
  { id:"archived", name:"preview/archived", created_at:old },
];

it("keeps the same persistent preview in both modes even when it is old and has no open PR", () => {
  expect(previewReview(rows, new Set(), now, sharedPreviewRef)[0].why).toBe("shared persistent preview");
  expect(previewReview(rows, new Set(), now).find(b=>b.id==="persistent")?.why).toBe("shared persistent preview");
});

it("only surfaces old unprotected leaves that are not referenced by an open PR", () => {
  expect(previewReview(rows, new Set(["active-pr"]), now).filter(b=>b.why==="review required").map(b=>b.id))
    .toEqual(["archived"]);
  expect(previewReview(rows, new Set(["active-pr"]), now, "active-pr")[0].why).toBe("referenced by open PR");
});
