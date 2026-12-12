import Link from "next/link";
import crosswalk from "@/data/bls-occupation-crosswalk.json";
import { occupationOutcomes } from "@/lib/occupation-activity";
import { dimensions, factors, displayRating } from "@/lib/occupation-profile";
import { onetVersion, type JobProfile } from "@/lib/occupation-profile-data";
import WorkContext, { CloseContactNote } from "./WorkContext";
import DisplacementEvidence from "./DisplacementEvidence";
import { taskExample } from "./taskExamples";
import { WEIGHTS } from "@/lib/scoring-shared";

const explanations: Record<string, string> = {
  "automation-risk": "The model suggests AI could take over some tasks. It assumes demand for this work may grow too slowly to make up the difference.",
  reorganize: "AI could handle some work while people continue to carry out other parts of the job.",
  grow: "The model assumes that lower costs could bring in enough new customers to create more work.",
  "less-change": "The model sees fewer tasks AI could take over. Some parts of the job could still change.",
};

const activityNames: Record<string, string> = {
  "information-processing": "Processing information",
  communication: "Communicating",
  "analysis-decision": "Analysis and decisions",
  "creative-generative": "Creative work",
  "coordination-management": "Coordination and management",
  "physical-manual": "Hands-on work",
  interpersonal: "Working with people",
  "technical-specialized": "Specialized technical work",
};

const panel = "rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:p-5";
const link = "underline text-indigo-200 hover:text-white underline-offset-4";

function NationalEstimate({ occupation, rating }: {
  occupation: JobProfile["occupation"];
  rating: NonNullable<JobProfile["rating"]>;
}) {
  const { scores, archetype, coverage } = rating;
  const illustration = taskExample(occupation);
  return (
    <section className={panel} aria-labelledby="job-category">
      <div className="flex flex-wrap gap-2 items-baseline justify-between">
        <p className="text-xs font-bold tracking-wider uppercase text-indigo-200">JobsData estimate</p>
        <a href="#factors" className={link + " text-sm font-medium"}>
          Five-factor score <strong className="tabular-nums">{displayRating(scores.netRisk100, "netRisk100")}</strong>
        </a>
      </div>
      <h2 id="job-category" className="mt-3 text-2xl font-bold text-white">{occupationOutcomes[archetype]}</h2>
      <p className="mt-2 text-white/85 leading-relaxed">{explanations[archetype]} The score can’t predict layoffs.</p>
      {illustration && (
        <div className="mt-4 pt-4 border-t border-white/15">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-indigo-200">What AI could help do</dt>
              <dd className="mt-1 leading-relaxed">{illustration.assistance}</dd>
            </div>
            <div>
              <dt className="font-semibold text-teal-200">What a person would still do</dt>
              <dd className="mt-1 leading-relaxed">{illustration.human}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-white/70">
            JobsData example inspired by an <a className={link} href="#activities">O*NET activity</a> · {illustration.activity}
          </p>
        </div>
      )}
      {archetype === "automation-risk" && <CloseContactNote slug={occupation.slug} />}
      {coverage < 1 && (
        <p className="mt-4 rounded-lg bg-amber-400/10 p-3 text-amber-100 text-sm">
          Limited data. Activity ratings cover about {Number((coverage * 100).toFixed(1))}% of the jobs in this profile.
          We use those jobs to estimate the full occupation’s activity mix.
        </p>
      )}
      <details className="mt-4 text-sm text-white/75">
        <summary className="cursor-pointer text-indigo-200">How does this relate to my county?</summary>
        <p className="mt-2 leading-relaxed">
          {archetype === "automation-risk"
            ? "This job counts toward the map’s share of workers in flagged occupations. "
            : "This job is outside the map’s share of workers in flagged occupations. "}
          The <Link href="/map" className={link}>county map</Link> estimates the share of working residents
          in occupations flagged for automation. It combines local job groups with national estimates like this one.
          Your employer and daily tasks may differ.
        </p>
        <p className="mt-2 leading-relaxed">
          The category follows a separate rule. AI exposure must reach 5 out of 10 and the demand score must
          stay below 7 for a job to be flagged. The rule would exclude jobs where hands-on
          and interpersonal activities account for at least 30% of total activity importance.
          No rated occupation reaches that cutoff, so the rule can miss the need for in-person work.
          In health care, law, education, protective services and community services, an AI assistance
          score of at least 5 also rules out a flag. Licensing and safety requirements vary by job.
          {" "}<Link href="/map#model-check" className={link}>How the model performed</Link>.
        </p>
      </details>
    </section>
  );
}

function ScoreBreakdown({ profile }: { profile: JobProfile }) {
  const { occupation, rating } = profile;
  if (!rating) return null;
  const unknownEducation = !occupation.education || occupation.education === "See How to Become One";
  return (
    <section aria-labelledby="factors">
      <h2 id="factors" className="text-xl font-bold mb-3 scroll-mt-24">What goes into the score?</h2>
      <p className="mb-4 text-white/80">Higher scores mean more pressure to automate under our assumptions.
        The score includes how fast employers might adopt AI and how easily workers could change roles.</p>
      <div className={panel + " space-y-5"}>
        {factors.map(key => {
          const { label, description, isPressure } = dimensions[key];
          const value = rating.scores[key];
          return (
            <div key={key}>
              <div className="flex justify-between gap-2 items-baseline">
                <span className="font-semibold">{label}</span>
                <span className="font-bold tabular-nums">{displayRating(value, key)}</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden my-2" aria-hidden="true">
                <div className={isPressure ? "h-full bg-amber-300" : "h-full bg-teal-300"} style={{ width: value * 10 + "%" }} />
              </div>
              <p className={isPressure ? "text-xs text-amber-200" : "text-xs text-teal-200"}>
                {isPressure ? "Raises" : "Lowers"} the score · {Math.round(WEIGHTS[key] * 100)}% weight
              </p>
              <p className="mt-1 text-sm text-white/75 leading-relaxed">{description}</p>
              {key === "adaptability" && (unknownEducation || !occupation.pay) && (
                <p className="mt-2 text-sm text-amber-100">
                  {unknownEducation && "BLS gives no single education requirement. The model uses a high school education as a starting point. "}
                  {!occupation.pay && "Median pay is unavailable. The model uses the bottom pay rank."}
                </p>
              )}
            </div>
          );
        })}
        <p className="text-sm leading-relaxed text-white/75">
          We reverse the three factors that lower the score, apply the weights above and convert the result
          to a 0–100 scale. Weights and cutoffs are assumptions.{" "}
          <Link className={link} href="/occupation-exposure#methodology">See the methods and research</Link>.
        </p>
      </div>
    </section>
  );
}

function Activities({ occupation }: { occupation: JobProfile["occupation"] }) {
  const top = [...occupation.tasks].sort((a, b) => b.importance - a.importance);
  const mix = Object.entries(occupation.taskComposition).sort(([, a], [, b]) => b - a);
  return (
    <section aria-labelledby="activities">
      <h2 id="activities" className="text-xl font-bold scroll-mt-24">Top work activities</h2>
      <p className="mt-2 mb-4 text-white/75">
        O*NET rates each activity’s importance from 1 to 5.
        These ratings describe the work. They don’t measure hours or the chance of automation.
      </p>
      <div className={panel}>
        <ol className="divide-y divide-white/10">
          {top.map(task => (
            <li key={task.name} className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
              <div>
                <p>{task.name}</p>
                <p className="text-xs text-white/65 mt-1">{activityNames[task.category]}</p>
              </div>
              <span className="text-white/85 tabular-nums">{task.importance.toFixed(2)}</span>
            </li>
          ))}
        </ol>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-indigo-200">Activity mix and O*NET sources</summary>
          <p className="mt-3 mb-3 text-white/75">
            Each bar shows a category’s share of total importance across all rated activities.
            {occupation.onetCodes.length > 1 && " For this combined profile, we weight the occupations by national employment."}
          </p>
          {mix.map(([key, share]) => (
            <div key={key} className="mt-3">
              <div className="flex items-baseline justify-between gap-2">
                <span>{activityNames[key]}</span>
                <span className="text-white/85 tabular-nums">{(share * 100).toFixed(1)}%</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-indigo-300" style={{width: share * 100 + "%"}} />
              </div>
            </div>
          ))}
          <p className="mt-5 text-white/75">
            Adapted from <a className={link} href="https://www.onetcenter.org/database.html">O*NET {onetVersion}</a>,
            U.S. Department of Labor, ETA, under <a className={link} href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
            {occupation.onetCodes.map(code => (
              <li key={code}>
                <a className={link} href={`https://www.onetonline.org/link/summary/${code}`}>
                  {occupation.onetTitle || "O*NET"} {code}
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}

function BlsComparison({ occupation }: { occupation: JobProfile["occupation"] }) {
  if (!occupation.blsCodes.length) return null;
  const bySoc: Record<string, {title: string; exposure: string}> = crosswalk.bySoc;
  const included = new Set<string>(occupation.onetCodes);
  return (
    <section aria-labelledby="bls-exposure" className={panel}>
      <h2 id="bls-exposure" className="font-bold text-lg">
        BLS AI exposure · {occupation.blsAiExposure || "Varies by role"}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-white/80">
        The Bureau of Labor Statistics compares how exposed occupations are to AI.
        Even highly exposed workers may use AI to help with tasks and keep their jobs.
        This separate rating doesn’t affect the JobsData score.
      </p>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-indigo-200">Which jobs are included?</summary>
        <ul className="mt-2 divide-y divide-white/10">
          {occupation.blsCodes.map(code => (
            <li key={code} className="py-2">
              <p>{bySoc[code].title} · {bySoc[code].exposure} exposure</p>
              <p className="mt-1 text-xs text-white/75">
                BLS {code} · {included.has(code + ".00") ? "Activity data included" : "Activity data excluded"}
              </p>
            </li>
          ))}
        </ul>
        <a href="https://www.bls.gov/emp/publications/ai-exposure-categories.htm" className={link}>
          How BLS measures AI exposure
        </a>
      </details>
    </section>
  );
}

export default function OccupationSlugPage({ profile }: { profile: JobProfile }) {
  const { occupation, rating } = profile;
  return (
    <article className="max-w-3xl mx-auto space-y-7" style={{ overflowWrap: "anywhere" }}>
      <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <Link className={link} href="/map">← Regional map</Link>
        <Link className={link} href="/occupation-exposure">Browse occupations</Link>
      </nav>
      <header>
        <h1 className="publication-title !mb-3 !text-white">{occupation.title}</h1>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/75">
          {!!occupation.jobs && <span>{occupation.jobs.toLocaleString("en-US")} U.S. jobs in 2025</span>}
          {!!occupation.pay && <span>${occupation.pay.toLocaleString("en-US")} median annual pay</span>}
          {occupation.education && occupation.education !== "See How to Become One" && <span>{occupation.education}</span>}
        </div>
      </header>
      {rating ? (
        <NationalEstimate occupation={occupation} rating={rating} />
      ) : (
        <p className={panel + " text-amber-100"}>
          We don’t have enough matched activity and employment data for this occupation.
          {!!occupation.jobs && " We need ratings for at least half of the jobs in this profile."}
          {" "}We’ve left it out of the map’s scoring and automation categories.
        </p>
      )}
      <DisplacementEvidence slug={occupation.slug} />
      {rating && <WorkContext slug={occupation.slug} />}
      <BlsComparison occupation={occupation} />
      {rating && (
        <>
          <ScoreBreakdown profile={profile} />
          <details className={panel}>
            <summary className="font-semibold text-indigo-200 cursor-pointer">Why Gemini gave this exposure rating</summary>
            <p className="mt-3 text-sm text-white/65">
              This is an AI-generated assessment published in{" "}
              <a className={link} href="https://github.com/karpathy/jobs">Andrej Karpathy’s Jobs dataset</a>.
              It describes a scenario and does not establish whether anyone lost a job.
            </p>
            <p className="mt-2 text-white/85 leading-relaxed">{occupation.exposure_rationale}</p>
          </details>
          <Activities occupation={occupation} />
          <section className={panel}>
            <h2 className="font-semibold mb-1">Explore practical ways to work with AI</h2>
            <Link href={`/scorecard/${occupation.slug}`} className={link}>See the action plan for this job →</Link>
          </section>
        </>
      )}
      <footer className="pt-5 border-t border-white/15 flex flex-wrap gap-4 text-sm">
        <a href={occupation.blsUrl} className={link}>Bureau of Labor Statistics job profile</a>
        <Link className={link} href="/occupation-exposure">Compare occupations</Link>
      </footer>
    </article>
  );
}
