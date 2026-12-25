import { officialJob } from "./job-directory";
import { alternateIndex, searchJobs, specialtyIndex, type Search } from "./job-search";
import alternates from "@/data/job-alternates.json";
import translations from "@/data/job-translations.json";
import specialties from "@/data/job-specialties.json";

// Loaded only for a job search. No entered text leaves the browser.
const aliases = [...alternateIndex(alternates), ...alternateIndex(translations)];
const work = specialtyIndex(specialties);
export function lookupJobs(input: string, limit = 8): Search {
  const official = officialJob(input);
  if (official && limit > 0 && input.length <= 180) {
    return { results: [{ ...official, match: "title" }], direct: true };
  }
  return searchJobs(input, limit, aliases, false, work);
}
