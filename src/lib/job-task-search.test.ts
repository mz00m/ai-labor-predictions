import { describe, expect, it } from "vitest";
import { coverage, searchTasks } from "./job-task-search";
import { lookupJobs } from "./job-lookup";
import { jobPath } from "./job-directory";

describe("Discovering occupations through everyday tasks", () => {
  it("covers published Core statements only and preserves their original text", () => {
    expect(coverage).toEqual({ statements: 14071, occupations: 772 });
    const results = searchTasks("Prepare tax returns");
    expect(results.map(r => r.code).sort()).toEqual(["13-2011.00", "13-2082.00"]);
    for (const row of results) {
      expect(row.task.text.toLowerCase()).toContain("prepare tax returns");
      expect(row.task.date).toMatch(/^\d{2}\/\d{4}$/);
      expect(row.href).toBe(jobPath(lookupJobs(row.code).results[0]));
    }
  });
  it("matches complete words in a single statement, one per O*NET occupation", () => {
    const matches = searchTasks("read blueprints");
    expect(new Set(matches.map(m => m.code)).size).toBe(matches.length);
    expect(matches[0].phrase).toBe(true);
    expect(matches.every(m => m.task.text.toLowerCase().includes("blueprints"))).toBe(true);
    expect(searchTasks("Draw blood").map(m => m.title)).toEqual(["Phlebotomists"]);
    for (const term of ["", "a", "of the", "blueprints insulin", "123xyz", "read ".repeat(31)]) {
      expect(searchTasks(term), term).toEqual([]);
    }
  });
});
