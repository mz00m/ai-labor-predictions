import { profiles } from "@/lib/occupation-profile-data";
import { jobPathways, pathwayAreas } from "@/lib/job-pathways";
import PathwayList from "./PathwayList";
import s from "./Pathways.module.css";

export default function Pathways({ slug }: { slug: string }) {
  const job = profiles.get(slug);
  if (!job) return null;
  const model = jobPathways(slug);
  return (
    <section className={s.paths} id="paths" aria-labelledby="paths-title">
      <h2 id="paths-title">Where else could you use your skills?</h2>
      {model ? (
        <PathwayList key={slug} model={model} areas={pathwayAreas} />
      ) : (
        <p>We couldn’t verify a skills match for this job. <a href={job.occupation.blsUrl}>Explore the BLS career guide</a>.</p>
      )}
    </section>
  );
}
