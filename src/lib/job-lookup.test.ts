import { describe, expect, it } from "vitest";
import { jobPath, jobTitles, medicalBillingSearchLabel, officialJob, profileForCode, roles } from "./job-directory";
import { lookupJobs } from "./job-lookup";
import { findJobs } from "./job-search";
import { additionalCodes, growthRows, jobTrend, occupationFields } from "./job-trends";
import { roleGuides } from "./job-evidence";
import { shareDetail } from "./share-details";
import bridge from "@/data/job-onet-codes.json";

describe("Finding a U.S. occupation", () => {
  it("keeps official titles available while other search terms download", () => {
    for (const job of jobTitles) {
      expect(officialJob(job.title)?.slug, job.title).toBe(job.slug);
      expect(lookupJobs(job.title).results[0]?.slug, job.title).toBe(job.slug);
    }
    expect(roles.size).toBe(831);
    for (const [code, job] of roles) {
      const quick = officialJob(job.title)!;
      expect(quick.code, job.title).toBe(code);
      const { results, direct } = lookupJobs(job.title);
      expect(direct && results[0]?.code, job.title).toBe(code);
      expect(jobPath(results[0])).toBe(jobPath(quick));
    }
  });

  it("follows BLS's published O*NET bridge, including combined occupations", () => {
    expect(Object.keys(bridge)).toHaveLength(996);
    for (const [full, code] of Object.entries(bridge)) {
      expect(lookupJobs(full).results[0]?.code, full).toBe(code);
    }
    expect(lookupJobs("BLS 29-1212").results[0]?.title).toBe("Cardiologists");
    expect(lookupJobs("151252").results[0]?.code).toBe("15-1252");
    expect(jobPath(lookupJobs("15-2051.01").results[0])).toContain("specialty=15-2051.01");
  });

  it("resolves everyday names, credentials and spelling variants", () => {
    for (const [term, code] of Object.entries({
      "A&P mechanic": "49-3011", "Fotógrafa de bodas": "27-4021",
      "OB surgical technologist": "29-2055", "BooK Keeper": "43-3031", "R.N.": "29-1141", "C.N.A.": "31-1131",
      "Software Engineer": "15-1252", "Software QA tester": "15-1253",
      "UX designer": "15-1255", "Senior mechanical engineer": "17-2141",
      "Welder": "51-4121", "realtor": "41-9022", "barista": "35-3023",
      "Butchers": "51-3021", "3D animator": "27-1014", "4-H agent": "25-9021",
      "enfermera registrada": "29-1141", "Camarógrafo de televisión": "27-4031",
      "abogado": "23-1011", "tecnico de farmacia": "29-2052",
    })) expect(lookupJobs(term).results[0]?.code, term).toBe(code);
    expect(lookupJobs("flight attendent").results[0]?.match).toBe("spelling");
    expect(lookupJobs("flight attendent").direct).toBe(false);
    expect(lookupJobs("taxista").results[0]?.code).toBe("53-3054");
    expect(lookupJobs("consejero de salud mental").results[0]?.specialty).toBe("21-1014.00");
    expect(lookupJobs("niñera").results[0]?.specialty).toBeUndefined();
    expect(lookupJobs("taxista").direct).toBe(false);
    for (const [term, expected, unrelated] of [
      ["médico (familiar)", "29-1215", "29-1081"], ["programador (junior)", "15-1251", "43-6011"],
      ["soy programador", "15-1251", "43-4171"], ["soy médico", "29-1215", "29-1081"],
      ["soy taxista", "53-3054", "53-7199"], ["surgical tech", "29-2055", "29-2042"],
    ]) {
      const hits = lookupJobs(term);
      expect(hits.direct, term).toBe(false);
      expect(hits.results[0]?.code, term).toBe(expected);
      expect(hits.results.map(r => r.code), term).not.toContain(unrelated);
    }
    expect(lookupJobs("enfermeros de cuidado critico").results[0]?.specialty).toBe("29-1141.03");
  });

  it("offers the occupation in a pay, outlook or exposure question without assuming an answer", () => {
    for (const [query, code] of [
      ["registered nurses salary", "29-1141"], ["Salary for an RN?", "29-1141"],
      ["QA tester AI risk", "15-1253"], ["projected openings for software developers", "15-1252"],
      ["sueldo de una enfermera registrada", "29-1141"], ["actor hourly pay", "27-2011"],
      ["Impact of AI on tax preparers", "13-2082"], ["software developer job outlook", "15-1252"],
    ]) {
      const result = lookupJobs(query);
      expect(result.direct, query).toBe(false);
      expect(result.results[0]?.code, query).toBe(code);
    }
    expect(lookupJobs("15-2051.01 salary").results[0]?.specialty).toBe("15-2051.01");
    expect(lookupJobs("customer support pay").results.map(r => r.code)).toEqual(
      lookupJobs("customer support").results.map(r => r.code),
    );
    for (const q of [
      "salary calculator", "salary for AI", "sueldo de un", "Apple Pay", "annual pay", "base pay",
      "salary for me", "net pay", "salary for 99-9999", "RN" + " ".repeat(180) + "pay",
    ]) {
      expect(lookupJobs(q).results, q).toEqual([]);
    }
    expect(lookupJobs("RN salary", 0).results).toEqual([]);
  });

  it("keeps both jobs when articles or short forms follow a conjunction", () => {
    for (const [query, a, b] of [
      ["RN or an LPN", "29-1141", "29-2061"], ["AP or PCP", "43-3031", "29-1215"],
      ["trabajo como electricista o un plomero", "47-2111", "47-2152"],
      ["an electrician or a plumber", "47-2111", "47-2152"],
      ["electricians or plumbers", "47-2111", "47-2152"],
    ]) {
      const result = lookupJobs(query);
      expect(result.direct, query).toBe(false);
      expect(result.results.map(r => r.code), query).toEqual(expect.arrayContaining([a, b]));
    }
  });

  it("shows medical billing and coding separately for everyday billing titles", () => {
    for (const term of [
      "medical billing", "medical biller", "medical billers", "Medical Billing Specialist",
      "medical billing specialists", "medical billing and coding", "medical billing and coding specialists",
      "medical billing specialist salary",
    ]) {
      const { results, direct } = lookupJobs(term);
      expect(direct, term).toBe(false);
      expect(results.slice(0, 2).map(r => r.code), term).toEqual(["43-3021", "29-2072"]);
      expect(jobPath(results[0]), term).toBe("/jobs/financial-clerks?role=43-3021");
      expect(jobPath(results[1]), term).toBe("/jobs/medical-records-and-health-information-technicians");
      expect(medicalBillingSearchLabel(term, results[0].code)).toBe("Medical billing and patient accounts");
      expect(medicalBillingSearchLabel(term, results[1].code)).toBe("Medical coding and health records");
    }
    for (const term of ["medical coder", "medical coders", "medical coding specialists"]) {
      expect(lookupJobs(term).results[0]?.code, term).toBe("29-2072");
    }
    expect(medicalBillingSearchLabel("financial clerks", "43-3021")).toBeUndefined();
  });

  it("suggests alternate occupation titles from plurals, reordered words and small typos", () => {
    for (const [term, code] of [
      ["revenue cycle specialists", "43-3021"],
      ["revenue cycle specalist", "43-3021"],
      ["cycle revenue specialist", "43-3021"],
      ["revenue cycle spec", "43-3021"],
      ["clinical documentation specialists", "29-2072"],
      ["clinical documetnation specialist", "29-2072"],
      ["CT simulation therapists", "29-1124"],
      ["commercial refrigertion service tech", "49-9021"],
      ["credentialing coordinators", "13-1071"],
    ]) {
      const result = lookupJobs(term);
      expect(result.direct, term).toBe(false);
      expect(result.results.map(r => r.code).slice(0, 3), term).toContain(code);
    }
    const ambiguous = lookupJobs("medical billng specialists");
    expect(ambiguous.direct).toBe(false);
    expect(ambiguous.results.map(r => r.code)).toEqual(expect.arrayContaining(["43-3021", "29-2072"]));
    expect(lookupJobs("completely made up shoeblobber").results).toEqual([]);
    expect(lookupJobs("medical coding specialist").results[0]?.code).toBe("29-2072");
  });

  it("offers choices instead of guessing when a name covers different jobs", () => {
    for (const term of ["architect", "writer", "maestro", "médico", "PA", "PT", "PM", "MA", "CST", "ER tech", "teacher", "assistant", "driver", "engineer", "machine learning engineer", "doctor"]) {
      const { results, direct } = lookupJobs(term);
      expect(direct, term).toBe(false);
      expect(new Set(results.map(jobPath)).size, term).toBeGreaterThan(1);
    }
    for (const term of [" ", "--", "xxxyyyzz", "costo del seguro médico", "15-1252.99", "99-9999", "911", "jobs near me", "remote jobs", "a".repeat(181)]) {
      expect(lookupJobs(term).results, term).toEqual([]);
    }
  });

  it("asks for a choice on workplace variants and ambiguous job descriptions", () => {
    for (const [term, codes] of [
      ["customer support", ["43-4051", "15-1232"]],
      ["barista or bartender", ["35-3023", "35-3011"]],
      ["doctor de los ojos", ["29-1041", "29-1241"]],
      ["PT or OT", ["29-1123", "29-1122"]],
      ["electricista con licencia", ["47-2111"]],
      ["EMT basic", ["29-2042"]],
      ["RN BSN", ["29-1141"]],
      ["recepcionista de otel", ["43-4081"]],
    ] as const) {
      const hits = lookupJobs(term);
      expect(hits.direct, term).toBe(false);
      expect(hits.results.map(r => r.code), term).toEqual(expect.arrayContaining([...codes]));
    }
    expect(lookupJobs("traductor gratis en línea").results).toEqual([]);
  });

  it("keeps profile-only tools within their own coverage", () => {
    const slugs = new Set(jobTitles.map(j => j.slug));
    for (const term of ["artist", "machine learning engineer", "nurse", "lifeguard", "receptionist", "teacher", "engineer"]) {
      const results = findJobs(term, Infinity);
      expect(new Set(results.map(j => j.slug)).size).toBe(results.length);
      expect(results.every(j => slugs.has(j.slug))).toBe(true);
    }
    for (const code of additionalCodes) {
      expect(findJobs(code)).toEqual([]);
      expect(findJobs(roles.get(code)!.title)).toEqual([]);
    }
  });
});

describe("Occupation evidence and navigation", () => {
  it("links every entry to its own line without changing score coverage", () => {
    expect(additionalCodes).toHaveLength(226);
    const all = growthRows("all");
    expect(all).toHaveLength(831);
    expect(occupationFields.flatMap(f => f.codes).sort()).toEqual(all.map(r => r.code).sort());
    for (const row of all) {
      const path = jobPath(row);
      const trend = jobTrend(row.slug)!;
      expect(trend.roles.some(r => r.code === row.code)).toBe(true);
      if (trend.roles.length > 1) expect(path).toMatch(new RegExp("role=" + row.code + "$"));
      if (!profileForCode.has(row.code)) {
        expect(path).toBe("/jobs/role/" + row.code);
        expect(shareDetail(path)?.title).toBe(row.title);
      }
    }
    expect(shareDetail("/jobs/role/29-1141")).toBeUndefined();
    expect(shareDetail("/jobs/role/99-9999")).toBeUndefined();
  });

  it("keeps units, missing estimates, tasks and related careers at the right level", () => {
    const seen = new Set<string>();
    for (const slug of new Set([...roles.values()].map(role => role.slug))) {
      const trend = jobTrend(slug)!;
      const guides = roleGuides(trend);
      for (const r of trend.roles) {
        const guide = guides[r.code];
        expect(guide.title).toBe(r.title);
        expect(guide.definitions.length).toBeGreaterThan(0);
        for (const def of guide.definitions) {
          seen.add(def.code);
          expect(bridge[def.code as keyof typeof bridge]).toBe(r.code);
          for (const job of def.related) expect(job.href).not.toBe(jobPath({ slug, code: r.code }));
        }
      }
    }
    expect(seen.size).toBe(996);
    expect(jobTrend("role/33-9092")?.roles[0]).toMatchObject({ jobs2025: 162000, wage2025: 33580, openings: 45400 });
    expect(jobTrend("actors")!.roles[0]).toMatchObject({ hourly: true, wage2025: 29.05 });
    expect(jobTrend(roles.get("45-3031")!.slug)?.pay2025).toBeNull();
    expect(jobTrend("military-careers")).toBeNull();
  });
});
