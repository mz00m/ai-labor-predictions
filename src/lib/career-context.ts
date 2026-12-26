// Resolve the references on the server. Only the selected profile's records
// travel to the client, even when switching specialties without a page load.
import rawReadings from "@/data/career-readings.json";
import rawQuestions from "@/data/career-questions.json";
import rawSectors from "@/data/career-sectors.json";
import handbookOutlooks from "@/data/career-handbook.json";
import rawFactors from "@/data/career-factors.json";
import rawSkills from "@/data/career-skills.json";
import directories from "@/data/career-directories.json";
import { profileForCode } from "./job-directory";

export type Reading = {
  outlet: string;
  author: string;
  url: string;
  date: string;
  updated?: boolean;
  asOf?: boolean;
  issue?: string;
  topic: string;
  kind: string;
  finding: string;
  limit: string;
  source?: { title: string; url: string };
  lead?: string;
};
type Sector = { code: string; name: string; jobs: number; share: number; projectedJobs: number; row: number };
type Factor = { text: string; industries: { name: string; row: number; code: string }[] };
type Skill = { id: string; name: string; text: string; mean: string; lower: string; upper: string; date: string };

type Outlook = { title: string; modified: string; paragraphs: string[] };

const outlooks: Record<string, Outlook> = handbookOutlooks;
const articles: Record<string, Reading> = rawReadings;
const questions: Record<string, { question: string; readings: string[] }> = rawQuestions;
const sectors: Record<string, Sector[]> = rawSectors;
const factors: Record<string, Factor[]> = rawFactors;
const skills: Record<string, Skill[]> = rawSkills;
const professionalGroups = new Set(directories);

function fieldNotes(code: string) {
  const row = questions[code];
  return { question: row.question, readings: row.readings.map(id => articles[id]) };
}

// The August 2026 BLS crosswalk includes one new handbook profile
// outside the legacy JobsData group slugs. Don't infer the other links.
function handbook(code: string) {
  const profile = profileForCode.get(code);
  const path = profile ? profile.category + "/" + profile.slug
    : code === "33-9092" ? "protective-service/recreational-protective-service-workers" : null;
  if (!path) return null;
  return {
    ...outlooks[path],
    url: "https://www.bls.gov/ooh/" + path + ".htm#tab-6",
    grouped: (profile?.codes.length ?? 1) > 1,
  };
}

export function occupationContext(code: string) {
  return {
    notes: fieldNotes(code),
    handbook: handbook(code),
    sectors: sectors[code],
    factors: factors[code] ?? [],
  };
}

export function specialtyContext(code: string) {
  return {
    notes: questions[code] ? fieldNotes(code) : null,
    skills: skills[code] ?? [],
    hasDirectory: professionalGroups.has(code),
  };
}
