// Keep the national crosswalk and O*NET tables on the server. Only send
// occupations directly related to the selected role to the browser.
import tables from "@/data/job-pathways.json";
import matrix from "@/data/bls-occupation-crosswalk.json";
import { jobTrend } from "./job-trends";
import { profiles } from "./occupation-profile-data";

type Row = (typeof tables.jobs)[number];
const jobs = new Map(tables.jobs.map(job => [job.soc, job]));
const usJobs = new Map(Object.entries(matrix.bySoc).map(([soc, row]) => [soc, row.jobs]));
export const pathwayAreas = [["US", "United States"], ...tables.states];

// Translate the O*NET wording to short phrases for people comparing jobs.
const shortLabels: Record<string, string> = {
  "Thinking Creatively": "creative thinking",
  "Active Learning": "learning new skills",
  "Management of Personnel Resources": "managing people",
  "Management of Material Resources": "managing supplies",
  "Management of Financial Resources": "budgeting",
  "Social Perceptiveness": "reading social cues",
  "Service Orientation": "helping people",
  "Operations Analysis": "assessing what users need",
  "Judgment and Decision Making": "making decisions",
  "Learning Strategies": "choosing how to teach or learn",
  "Operation and Control": "controlling equipment",
  "Assisting and Caring for Others": "caring for others",
  "Coaching and Developing Others": "coaching others",
  "Communicating with People Outside the Organization": "external communication",
  "Communicating with Supervisors, Peers, or Subordinates": "team communication",
  "Controlling Machines and Processes": "operating machinery",
  "Coordinating the Work and Activities of Others": "organizing team projects",
  "Developing Objectives and Strategies": "setting goals",
  "Developing and Building Teams": "building teams",
  "Documenting/Recording Information": "keeping records",
  "Drafting, Laying Out, and Specifying Technical Devices, Parts, and Equipment": "technical drafting",
  "Establishing and Maintaining Interpersonal Relationships": "building relationships",
  "Estimating the Quantifiable Characteristics of Products, Events, or Information": "estimating quantities",
  "Evaluating Information to Determine Compliance with Standards": "checking compliance",
  "Getting Information": "gathering information",
  "Guiding, Directing, and Motivating Subordinates": "leading teams",
  "Handling and Moving Objects": "moving objects",
  "Identifying Objects, Actions, and Events": "recognizing changes",
  "Inspecting Equipment, Structures, or Materials": "inspections",
  "Interpreting the Meaning of Information for Others": "explaining information",
  "Judging the Qualities of Objects, Services, or People": "assessing quality",
  "Making Decisions and Solving Problems": "decision making",
  "Monitoring Processes, Materials, or Surroundings": "monitoring conditions",
  "Monitoring and Controlling Resources": "tracking resources",
  "Operating Vehicles, Mechanized Devices, or Equipment": "operating vehicles or machines",
  "Organizing, Planning, and Prioritizing Work": "planning work",
  "Performing Administrative Activities": "administrative work",
  "Performing General Physical Activities": "physical work",
  "Performing for or Working Directly with the Public": "working with the public",
  "Providing Consultation and Advice to Others": "advising others",
  "Repairing and Maintaining Electronic Equipment": "electronics repair",
  "Repairing and Maintaining Mechanical Equipment": "mechanical repairs",
  "Resolving Conflicts and Negotiating with Others": "resolving disputes",
  "Scheduling Work and Activities": "scheduling",
  "Selling or Influencing Others": "sales or persuasion",
  "Staffing Organizational Units": "staffing",
  "Training and Teaching Others": "teaching others",
  "Updating and Using Relevant Knowledge": "keeping skills current",
  "Working with Computers": "computer work",
};
const skillLabels = tables.skills.map(label => shortLabels[label] ?? label.toLowerCase());
const means = skillLabels.map((_, i) => {
  const values = tables.jobs.flatMap(j => j.skills[i] ? [j.skills[i]!] : []);
  return values.reduce((sum, value) => sum + value, 0) / values.length;
});

function compareSkills(start: Row, end: Row) {
  const ratings = skillLabels.flatMap((label, i) => {
    const a = start.skills[i];
    const b = end.skills[i];
    if (!a || !b || b < 3) return [];
    const common = Math.min(a, b);
    return [{ label, common, emphasis: common - means[i], gap: b - a }];
  });
  // Pick skills that matter for both jobs and stand out across the survey.
  const shared = ratings.filter(r => r.common >= 3)
    .sort((a, b) => b.emphasis - a.emphasis)
    .slice(0, 2).map(r => r.label);
  const more = ratings.filter(r => r.gap >= 0.5 && !shared.includes(r.label))
    .sort((a, b) => b.gap - a.gap)[0]?.label;
  return { shared, more };
}

function role(row: Row) {
  const { soc, slug, title, wages, education, experience, training } = row;
  const profile = profiles.get(slug)!;
  const forecast = jobTrend(slug)?.roles.find(r => r.code === soc);
  return {
    soc, slug, title, wages, education, experience, training,
    changePct: forecast?.changePct ?? null,
    openings: forecast?.openings ?? null,
    score: profile.rating!.scores.netRisk100,
    handbook: profile.occupation.blsUrl,
    group: profile.occupation.blsCodes.length > 1 ? profile.occupation.title : null,
  };
}

export function jobPathways(slug: string) {
  const profile = profiles.get(slug);
  if (!profile?.rating) return null;
  const roles: Record<string, ReturnType<typeof role>> = {};
  const starts = profile.occupation.onetCodes
    .map(code => code.slice(0, 7))
    .sort((a, b) => (usJobs.get(b) ?? 0) - (usJobs.get(a) ?? 0));
  const routes = starts.flatMap(soc => {
    const start = jobs.get(soc);
    if (!start) return [];
    roles[soc] = role(start);
    const links = start.related.flatMap(([target, rank]) => {
      const next = jobs.get(String(target));
      if (!next || next.slug === slug || !profiles.get(next.slug)?.rating) return [];
      roles[next.soc] ??= role(next);
      return [{ to: next.soc, rank: Number(rank), ...compareSkills(start, next) }];
    });
    return [{ soc, links }];
  });
  return routes.length ? { roles, routes } : null;
}

export type JobPathways = NonNullable<ReturnType<typeof jobPathways>>;
