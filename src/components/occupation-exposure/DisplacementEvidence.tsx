import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import Link from "next/link";
import survey from "@/data/risk/displaced-workers.json";

const groupBySlug: Record<string, string> = survey.groupBySlug;
const groups: Record<string, typeof survey.national> = survey.groups;
const link = "underline text-amber-100 hover:text-white underline-offset-4";

export default function DisplacementEvidence({ slug }: { slug: string }) {
  const group = groups[groupBySlug[slug]];
  if (!group) {
    if (slug === "military-careers") return null;
    return (
      <p className="text-white/80 text-sm">
        This job spans several job groups, so there’s no single job loss estimate.
        {" "}<Link className={link} href="/map#employer-evidence">See the national evidence</Link>.
      </p>
    );
  }

  return (
    <section aria-labelledby="reported-losses" className="rounded-xl border border-amber-300/25 bg-amber-300/5 p-4 sm:p-5">
      <p className="text-xs font-bold tracking-wider uppercase text-amber-100">U.S. survey · {survey.period}</p>
      <h2 id="reported-losses" className="mt-2 text-xl font-bold">Job losses across the field</h2>
      <p className="mt-2 text-white/90 leading-relaxed">
        Across <strong>{group.label}</strong>, about{" "}
        <strong className="text-amber-100 tabular-nums">{group.abolished.toLocaleString("en-US")} people</strong> lost or left a job when their employer cut their position or shift.
      </p>
      <p className="mt-2 text-sm text-white/80">
        The survey covers many jobs. It can’t tell us how many of those cuts involved AI.
      </p>
      <details className="mt-2 text-sm text-white/75 leading-relaxed">
        <summary className="text-amber-100 cursor-pointer">Who was counted?</summary>
        <p className="mt-2">JobsData estimate · ±{group.abolishedMoe90.toLocaleString("en-US")} people at 90% confidence</p>
        <p className="mt-2">
          We used the <a className={link} href={survey.dataUrl}>{survey.survey} Displaced Worker Survey</a>{" "}
          to estimate U.S. totals for people age 20 and older, regardless of time on the job.
          We grouped similar occupations because the survey samples few people in each job.
          This estimate draws on {group.abolishedSample} responses about eliminated positions or shifts.
        </p>
        <p className="mt-2">
          People who cited a business closing or a lack of work are counted separately.
          A larger group can have more cuts simply because it has more workers.
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
          <a className={link} href={survey.sourceUrl}>BLS national results</a>
          <a className={link} href="https://github.com/mz00m/ai-labor-predictions/blob/main/docs/displaced-workers.md">JobsData calculation</a>
        </div>
      </details>
      <Link href="/map#employer-evidence" className={link + " inline-block mt-3 text-sm"}>What employers report about AI <ArrowRightIcon size={14} weight="bold" aria-hidden="true" className="inline-block align-[-0.12em]" /></Link>
    </section>
  );
}
