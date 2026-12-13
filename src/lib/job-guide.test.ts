import { describe, expect, it } from "vitest";
import { drivers, workExamples } from "./job-guide";
import { profiles } from "./occupation-profile-data";
import { findJobs, jobTitles, suggestJobs } from "./job-search";
import { jobTrend } from "./job-trends";

describe("JobsData job guides", () => {
  it("recognizes job titles, nicknames and commonly reported titles", () => {
    for (const [query,slug] of Object.entries({
      "  graphic designer  ":"graphic-designers", "RN":"registered-nurses", "CPA":"accountants-and-auditors",
      "Software Engineer":"software-developers", "UX designer":"web-developers","cardiologist":"physicians-and-surgeons",
      "physician":"physicians-and-surgeons", "financial analyst":"financial-analysts",
      "bookkeeper":"bookkeeping-accounting-and-auditing-clerks", "accounting technician":"bookkeeping-accounting-and-auditing-clerks",
      "welding apprentice":"welders-cutters-solderers-and-brazers", "welder":"welders-cutters-solderers-and-brazers", "EMT":"emts-and-paramedics",
      "warehouse worker":"hand-laborers-and-material-movers", "truck driver":"heavy-and-tractor-trailer-truck-drivers",
    })) expect(findJobs(query)[0]?.slug,query).toBe(slug);
    expect(findJobs(" -- ")).toEqual([]);
    expect(findJobs("xxxyyyzz")).toEqual([]);
  });
  it("normalizes realistic spelling and presents cautious typo suggestions", () => {
    expect(findJobs("E.M.T.")[0]?.slug).toBe("emts-and-paramedics");
    expect(findJobs("Apprentice Welder")[0]?.slug).toBe("welders-cutters-solderers-and-brazers");
    expect(findJobs("bookkeping")).toEqual([]);
    expect(suggestJobs("bookkeper")[0]?.slug).toBe("bookkeeping-accounting-and-auditing-clerks");
    expect(suggestJobs("welderr")[0]?.slug).toBe("welders-cutters-solderers-and-brazers");
    expect(suggestJobs("emt")).toEqual([]);
    expect(suggestJobs("purple moon")).toEqual([]);
  });
  it("keeps every title discoverable without inventing missing scores", ()=>{
    expect(jobTitles.length).toBe(profiles.size);
    for(const job of jobTitles) {
      const profile=profiles.get(job.slug)!;
      expect(profile.occupation.title).toBe(job.title);
      expect(findJobs(job.title)[0]?.slug,job.title).toBe(job.slug);
      const { assisted, judgment } = workExamples(profile);
      expect(assisted.length).toBeGreaterThan(15);
      expect(judgment.length).toBeGreaterThan(15);
      expect(assisted).not.toBe(judgment);
    }
  });
  it("explains the published automation score with the biggest factor first",()=>{
    for (const [slug, profile] of profiles) {
      if (!profile.rating) continue;
      const {scores}=profile.rating;
      const list=drivers(scores);
      const total=list.reduce((sum,x)=>sum+x.points,50);
      expect(Math.abs(scores.netRisk100-total),slug).toBeLessThanOrEqual(.50001);
      expect(list.every(r=>Math.abs(r.points)<=Math.abs(list[0].points))).toBe(true);
    }
    expect(drivers(profiles.get("graphic-designers")!.rating!.scores)[0].key).toBe("technicalExposure");
  });
  it("keeps pay, openings and jobs separate from risk",()=>{
    expect(jobTrend("graphic-designers")).toMatchObject({jobs2025:253100,openings:16000,changePct:-1.7});
    expect(jobTrend("software-developers")!.pay2025).toBeNull();
    expect(jobTrend("military-careers")).toBeNull();
  });
});
