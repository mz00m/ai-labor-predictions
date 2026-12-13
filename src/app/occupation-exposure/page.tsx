import type { Metadata } from "next";
import jobs from "@/data/karpathy-jobs.json";
import { chartOccupations, profiles } from "@/lib/occupation-profile-data";
import OccupationExposurePage from "@/components/occupation-exposure/OccupationExposurePage";

export const metadata: Metadata = {
  alternates: { canonical: "/occupation-exposure" },
  title: "How AI could affect your occupation",
  description:
    "Find your job, compare the five factors used on the JobsData map and explore how different assumptions change the score.",
};

export default function Page() {
  const records = chartOccupations(jobs);
  const unrated = Array.from(profiles.values()).filter(p => !p.rating && p.occupation.jobs)
    .map(({occupation: { slug, title }}) => ({ slug, title }));
  return <OccupationExposurePage records={records} unrated={unrated} />;
}
