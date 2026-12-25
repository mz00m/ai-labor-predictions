import { officialJob } from "./job-directory";
import { alternateIndex, knownJobTerm, searchJobs, specialtyIndex, type Search } from "./job-search";
import alternates from "@/data/job-alternates.json";
import translations from "@/data/job-translations.json";
import specialties from "@/data/job-specialties.json";

// Loaded only for a job search. No entered text leaves the browser.
const aliases = [...alternateIndex(alternates), ...alternateIndex(translations)];
const work = specialtyIndex(specialties);

function resolve(input: string, limit: number): Search {
  const official = officialJob(input);
  if (official) {
    return { results: [{ ...official, match: "title" }], direct: true };
  }
  return searchJobs(input, limit, aliases, false, work);
}

// Keep the original punctuation in codes like 15-2051.01. An explicit
// question can suggest a job but must never submit a result on its own.
const beforeTitle = /^(?:(?:salary|pay|wages?|job outlook|projected openings|openings|ai risk|ai exposure|automation risk) for|(?:impact|effect) of ai on|(?:salario|sueldo|riesgo de ia) de) (?:an? |the |un |una |el |la )?/i;
const afterTitle = / (?:salary|median salary|pay|hourly pay|wages?|hourly wages?|job outlook|projected openings|openings|ai risk|ai exposure|automation risk|ai impact|salario|sueldo|riesgo de ia)$/i;

export function lookupJobs(input: string, limit = 8): Search {
  if (input.length > 180 || limit < 1) return { results: [], direct: false };
  const text = input.trim().replace(/^[¿¡]+/g, "").replace(/\s+/g, " ").replace(/[?!¿¡]+$/g, "");
  const subject = text.replace(beforeTitle, "").replace(afterTitle, "");
  if (subject && subject !== text && !officialJob(input)) {
    const { results } = resolve(subject, limit);
    const named = knownJobTerm(subject) || results.some(r => r.match !== "related");
    return { results: named ? results : [], direct: false };
  }
  return resolve(input, limit);
}
