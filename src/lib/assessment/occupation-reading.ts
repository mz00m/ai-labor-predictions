import type { Reading } from "@/lib/career-context";
import { jobPath, roles } from "@/lib/job-directory";
import { lookupJobs } from "@/lib/job-lookup";
import titles from "@/data/job-titles.json";
import questions from "@/data/career-questions.json";
import articles from "@/data/career-readings.json";
import parents from "@/data/job-onet-codes.json";

const groups = new Map(titles.map(t => [t.slug, t.codes]));
const notes: Record<string, { readings: string[]; question: string }> = questions;
const readings: Record<string, Reading> = articles;
const crosswalk: Record<string, string> = parents;

// Reuse the directory's specialty override, including its parent fallback.
// Only show a dated reading when the role is known, never for a whole group.
export function occupationReading(code: string, specialty?: string) {
  if (!roles.has(code) || (specialty && crosswalk[specialty] !== code)) return null;
  const specific = specialty && notes[specialty];
  const row = specific || notes[code];
  const [item] = row.readings.map(id => readings[id])
    .sort((a, b) => b.date.localeCompare(a.date));
  return { item, question: row.question, inherited: Boolean(specialty && !specific) };
}

export function findReadingOptions(title: string) {
  const { results, direct } = lookupJobs(title, 5);
  const choices = new Map<string, { title: string; code: string; specialty?: string; href: string }>();
  for (const hit of results) {
    for (const code of hit.code ? [hit.code] : groups.get(hit.slug) ?? []) {
      const role = roles.get(code);
      if (!role) continue;
      const specialty = hit.specialty;
      const href = jobPath({ slug: role.slug, code, specialty });
      choices.set(href, { title: hit.specialtyTitle || role.title, code, specialty, href });
    }
  }
  const options = [...choices.values()];
  return { options, exact: direct && options.length === 1 };
}
