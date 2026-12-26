import { occupationContext, specialtyContext } from "./career-context";
import bridge from "@/data/job-onet-codes.json";
import source from "@/data/job-role-evidence.json";
import { jobPath, roleSlug } from "./job-directory";
import { jobTrend, type JobTrend } from "./job-trends";

type Definition = {
  code: string;
  title: string;
  text: string;
  tasks: { id: string; text: string; date: string }[];
  related: string[];
};
type Evidence = {
  title: string;
  education: string;
  experience: string;
  training: string;
  exposure: string;
  definitions: Definition[];
};
const evidence: Record<string, Evidence> = source;
const parents: Record<string, string> = bridge;

// Send only this profile and its immediate O*NET neighbors to the browser.
export function roleGuides(trend: JobTrend | null) {
  return Object.fromEntries((trend?.roles ?? []).map(({ code }) => {
    const entry = evidence[code];
    const definitions = entry.definitions.map(def => ({
      ...def,
      ...specialtyContext(def.code),
      related: def.related.map(target => {
        const other = parents[target];
        const siblings = evidence[other].definitions;
        const specialty = siblings.length > 1 ? target : undefined;
        const name = specialty && siblings.find(d => d.code === specialty)?.title;
        const slug = roleSlug(other);
        const row = jobTrend(slug)!.roles.find(r => r.code === other)!;
        const { title, hourly, wage2025, openings } = row;
        return { title, name, hourly, wage2025, openings, href: jobPath({ slug, code: other, specialty }) };
      }),
    }));
    return [code, { ...entry, ...occupationContext(code), definitions }] as const;
  }));
}
export type RoleGuides = ReturnType<typeof roleGuides>;
