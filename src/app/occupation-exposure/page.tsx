import { pageMetadata } from "@/lib/share-pages";
import jobs from "@/data/karpathy-jobs.json";
import { chartOccupations, profiles } from "@/lib/occupation-profile-data";
import OccupationExposurePage from "@/components/occupation-exposure/OccupationExposurePage";

export const metadata = pageMetadata("/occupation-exposure");

export default function Page() {
  const records = chartOccupations(jobs);
  const unrated = Array.from(profiles.values()).filter(p => !p.rating && p.occupation.jobs)
    .map(({occupation: { slug, title }}) => ({ slug, title }));
  return <OccupationExposurePage records={records} unrated={unrated} />;
}
