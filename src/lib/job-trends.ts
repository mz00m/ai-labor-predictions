import data from "@/data/job-trends.json";
import evidence from "@/data/job-role-evidence.json";
import { profileForCode, roleSlug } from "./job-directory";

type Estimate = {
  jobs2025: number;
  jobs2035: number;
  changeJobs: number;
  changePct: number;
  openings: number;
  employees2022: number | null;
  employees2025: number | null;
  wage2022: number | null;
  wage2025: number | null;
  hourly: boolean;
};

export type JobLine = Estimate & { code: string; title: string };
export type JobTrend = Pick<Estimate, "jobs2025" | "jobs2035" | "changeJobs" | "changePct" | "openings"> & {
  pay2025: number | null;
  roles: JobLine[];
};

export const trendSources = { table: data.table, survey2022: data.survey2022, survey2025: data.survey2025 };

const groups = new Map<string, JobLine[]>();
const rows: Record<string, Estimate> = data.rows;
export const additionalCodes = Object.keys(rows).filter(code => !profileForCode.has(code));
export const occupationFields = Object.entries(data.fields).map(([prefix, name]) => ({
  name, codes: Object.keys(rows).filter(code => code.startsWith(prefix)),
}));
for (const [code, { title }] of Object.entries(evidence)) {
  const slug = roleSlug(code);
  const roles = groups.get(slug) ?? [];
  roles.push({ ...rows[code], code, title });
  groups.set(slug, roles);
}
for (const roles of groups.values()) roles.sort((a, b) => b.jobs2025 - a.jobs2025);

export function jobTrend(slug: string): JobTrend | null {
  const roles = groups.get(slug);
  if (!roles?.length) return null;
  const sum = (key: "jobs2025" | "jobs2035" | "changeJobs" | "openings") =>
    roles.reduce((total, role) => total + role[key], 0);
  const jobs2025 = sum("jobs2025");
  const jobs2035 = sum("jobs2035");
  const changeJobs = sum("changeJobs");
  const one = roles.length === 1 ? roles[0] : null;
  return {
    jobs2025,
    jobs2035,
    changeJobs,
    openings: sum("openings"),
    // Use the actual BLS change for single roles, as published counts are rounded.
    changePct: one?.changePct ?? Number((changeJobs * 100 / jobs2025).toFixed(1)),
    pay2025: one && !one.hourly ? one.wage2025 : null,
    roles,
  };
}

// Rank specific occupations. Combining them first would hide roles that grow
// even as other jobs in the same profile decline.
export function growthRows(scope: "profiles" | "all" = "profiles") {
  return Array.from(groups, ([slug, roles]) => roles
    .filter(r => scope === "all" || profileForCode.has(r.code))
    .map(r => ({
    slug, title: r.title, code: r.code,
    employeeChange: r.employees2022 !== null && r.employees2025 !== null
      ? r.employees2025 - r.employees2022 : null,
    changeJobs: r.changeJobs,
    changePct: r.changePct,
    openings: r.openings,
  }))).flat();
}

export type GrowthRow = ReturnType<typeof growthRows>[number];
