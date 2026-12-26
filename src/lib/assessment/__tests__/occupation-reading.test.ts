import { describe, expect, it } from "vitest";
import { roles } from "@/lib/job-directory";
import { occupationContext, specialtyContext } from "@/lib/career-context";
import specialties from "@/data/job-specialties.json";
import parents from "@/data/job-onet-codes.json";
import { findReadingOptions, occupationReading } from "../occupation-reading";

describe("action plan occupation readings", () => {
  it("offers the matching guide's dated reading, caveat, source and question for every occupation and specialty", () => {
    function check(code: string, specialty?: string) {
      const own = specialty && specialtyContext(specialty).notes;
      const source = own || occupationContext(code).notes;
      const result = occupationReading(code, specialty)!;
      expect(result.question).toBe(source.question);
      expect(source.readings).toContainEqual(result.item);
      expect(result.inherited).toBe(Boolean(specialty && !own));
      expect(result.item.limit).toBeTruthy();
      expect(result.item.url).toMatch(/^https:\/\//);
      expect(result.item.date).toBe([...source.readings.map(r => r.date)].sort().pop());
      const match = findReadingOptions(specialty ?? code);
      // Single-specialty roles have no selector. Their one definition shares
      // the parent's reading and the canonical directory path omits the query.
      const selected = specialty && specialty in specialties ? specialty : undefined;
      const option = match.options.find(o => o.code === code && o.specialty === selected);
      expect(option, specialty ?? code).toBeDefined();
      expect(occupationReading(code, selected)?.item).toEqual(result.item);
    }
    for (const code of roles.keys()) check(code);
    for (const [specialty, code] of Object.entries(parents)) check(code, specialty);
  });

  it("asks before showing evidence for ambiguous titles and never substitutes another specialty", () => {
    expect(findReadingOptions("customer support").exact).toBe(false);
    expect(findReadingOptions("doctor").options.length).toBeGreaterThan(1);
    expect(findReadingOptions("XYZXYZZY").options).toEqual([]);
    expect(occupationReading("13-1081", "11-3071.04")).toBeNull();
    expect(occupationReading("99-9999")).toBeNull();
    expect(findReadingOptions("13-1022.00").options[0].href).toBe(
      "/jobs/purchasing-managers-buyers-and-purchasing-agents?role=13-1020&specialty=13-1022.00"
    );
  });
});
