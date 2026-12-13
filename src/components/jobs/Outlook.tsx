import { profiles } from "@/lib/occupation-profile-data";
import { jobOutlook } from "@/lib/job-outlook";
import OutlookWeek from "./OutlookWeek";

export default function Outlook({ slug }: { slug: string }) {
  const profile = profiles.get(slug);
  if (!profile) return null;
  return <OutlookWeek key={slug} model={jobOutlook(profile.occupation)} />;
}
