import labels from "@/data/job-labels.json";
import titles from "@/data/job-titles.json";

export type JobTitle = { title: string; slug: string; category: string };
export const jobTitles: JobTitle[] = titles.map(({ slug, title, category }) => ({ slug, title, category }));
export const profileForCode = new Map(titles.flatMap(job => job.codes.map(code => [code, job] as const)));

// The BLS handbook covers a three-occupation group. Retain the legacy slug and
// search term; the narrower "butchers" result belongs to 51-3021.
export function profileName(job: { slug: string; title: string }) {
  return job.slug === "butchers-and-meat-cutters" ? "Meat, poultry, and fish processing workers" : job.title;
}

// The existing 342 profile slugs remain stable. A role without a broader
// JobsData profile has only the evidence available at its BLS code.
export function roleSlug(code: string) {
  return profileForCode.get(code)?.slug ?? "role/" + code;
}

export function jobPath(job: { slug: string; code?: string; specialty?: string }) {
  const grouped = job.code && (profileForCode.get(job.code)?.codes.length ?? 0) > 1;
  const params = new URLSearchParams();
  if (grouped) params.set("role", job.code!);
  if (job.specialty) params.set("specialty", job.specialty);
  return "/jobs/" + job.slug + (params.size ? "?" + params : "");
}

export function normalize(input: string) {
  return input.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/['’]/g, "").replace(/\b(?:[a-z]\.\s*)+[a-z]\b\.?/g, s => s.replace(/[.\s]/g, ""))
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
}

export const roles = new Map(Object.entries(labels).map(([code, title]) => [
  code, { title, slug: roleSlug(code), code, category: profileForCode.get(code)?.category ?? "" },
]));

// Protect fast keyboard and paste interactions on a cold connection.
// Official titles are available before the optional names have downloaded.
const official = new Map<string, JobTitle & { code?: string }>();
for (const role of roles.values()) official.set(normalize(role.title), role);
for (const { slug, title, category, codes } of titles) {
  const name = profileName({ slug, title });
  official.set(normalize(name), { slug, title: name, category, code: codes.length === 1 ? codes[0] : undefined });
}
official.set("butchers", roles.get("51-3021")!);
export function officialJob(input: string) {
  return official.get(normalize(input));
}

// These everyday labels distinguish two overlapping medical-billing titles.
// They are not separately measured BLS occupations. Official titles and
// statistics stay attached to the original occupation codes.
export const medicalBillingRoles: Record<string, { label: string; description: string; other: string }> = {
  "43-3021": {
    label: "Medical billing and patient accounts",
    description: "If you prepare bills, check charges against hospital records, or resolve billing errors, this is the relevant broader occupation. The figures below include billing work outside healthcare.",
    other: "29-2072",
  },
  "29-2072": {
    label: "Medical coding and health records",
    description: "If you assign diagnosis or procedure codes, check medical records, or maintain records for insurance reimbursement, this is the relevant occupation. The figures cover all medical records specialists.",
    other: "43-3021",
  },
};

export function medicalBillingSearchLabel(input: string, code?: string) {
  return code && /\bmedical bill(?:ing|ers?)\b/.test(normalize(input)) ? medicalBillingRoles[code]?.label : undefined;
}
