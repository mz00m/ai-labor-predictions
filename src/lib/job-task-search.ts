import data from "@/data/job-core-tasks.json";
import crosswalk from "@/data/job-onet-codes.json";
import { jobPath, normalize, roles } from "./job-directory";

type Task = { id: string; text: string; date: string };
const tasks: Record<string, { title: string; tasks: Task[] }> = data;
const parents: Record<string, string> = crosswalk;
const hasSpecialties = new Set<string>();
const seen = new Set<string>();
for (const parent of Object.values(parents)) {
  if (seen.has(parent)) hasSpecialties.add(parent);
  seen.add(parent);
}

// Every word must occur within one published Core statement. Preserve
// the sentence, O*NET ID, date and specialty for the reader to check.
const entries = Object.entries(tasks).flatMap(([code, group]) =>
  group.tasks.map(task => ({ task, code, words: " " + normalize(task.text) + " " })));
export const coverage = {
  statements: entries.length,
  occupations: new Set(Object.keys(tasks).map(id => parents[id])).size,
};

export function searchTasks(query: string) {
  const phrase = normalize(query);
  const terms = phrase.split(" ").filter(w => !/^(a|an|the|and|to|of|for|with|on|in|i|or)$/.test(w));
  if (query.length > 120 || !terms.some(w => w.length >= 3)) return [];
  const matches = new Map<string, { task: Task; phrase: boolean }>();
  for (const { task, code, words } of entries) {
    if (matches.get(code)?.phrase) continue;
    const whole = words.includes(" " + phrase + " ");
    if (!whole && (matches.has(code) || !terms.every(term => words.includes(" " + term + " ")))) continue;
    matches.set(code, { task, phrase: whole });
  }
  // Exact phrases first, then alphabetical order. This is a text search,
  // with no assumptions about qualifications, job openings or similarity.
  return Array.from(matches, ([code, result]) => {
    const job = roles.get(parents[code])!;
    const specialty = hasSpecialties.has(job.code) ? code : undefined;
    return { ...result, code, title: tasks[code].title, occupation: job.title, href: jobPath({ ...job, specialty }) };
  }).sort((a,b) => Number(b.phrase) - Number(a.phrase) || a.title.localeCompare(b.title, "en-US"));
}
