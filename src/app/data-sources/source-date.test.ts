import { expect, it } from "vitest";
import { formatSourceDate } from "./source-date";

it("preserves the precision of a report date separately from the review date", () => {
  expect(formatSourceDate("2026-11")).toBe("Nov 2026");
  expect(formatSourceDate("2026-12")).toBe("Dec 2026");
  expect(formatSourceDate("2026")).toBe("2026");
  expect(formatSourceDate("2026-12-01")).toBe("Dec 1, 2026");
  expect(formatSourceDate("2026-12-31")).toBe("Dec 31, 2026");
  expect(formatSourceDate("unknown")).toBe("Unknown");
});
