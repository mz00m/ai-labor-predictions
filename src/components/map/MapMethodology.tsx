import Link from "next/link";

const DIMENSIONS = [
  {
    label: "Technical Exposure",
    role: "Pressure",
    roleColor: "#DC2626",
    description:
      "How much might the tasks in this occupation overlap with AI capabilities? The starting estimate comes from Gemini ratings in Andrej Karpathy’s jobs dataset. It does not measure AI use at work.",
  },
  {
    label: "Adoption Speed",
    role: "Pressure",
    roleColor: "#DC2626",
    description:
      "Assumed time from modeled cost crossover to deployment, based on the occupation’s task mix. It is not a measured rollout rate.",
  },
  {
    label: "Worker Adaptability",
    role: "Buffer",
    roleColor: "#16A34A",
    description:
      "We use pay rank and typical entry education as proxies for a worker’s ability to switch jobs. Neither directly measures whether someone can retrain.",
  },
  {
    label: "Demand Elasticity",
    role: "Buffer",
    roleColor: "#16A34A",
    description:
      "When AI makes output cheaper, does demand expand enough to offset job losses? We use assumptions by job group, with adjustments for selected job titles and pay.",
  },
  {
    label: "AI Complementarity",
    role: "Buffer",
    roleColor: "#16A34A",
    description:
      "Does AI replace workers or make them more productive? Estimated from task composition and adjusted by job dimensionality — the number of distinct task clusters.",
  },
];

export default function MapMethodology({ modelDate, countyYear, rated, unrated, partial }: { modelDate: string; countyYear: number; rated: number; unrated: number; partial: number }) {
  return (
    <section id="methodology" className="mb-12 scroll-mt-24">
      <section id="model-check" className="mb-8 scroll-mt-24 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6 text-slate-700">
        <h2 className="text-xl font-bold text-heading">Can this map predict layoffs?</h2>
        <p className="mt-2 text-md max-w-3xl">
          We haven’t found reliable evidence that it can. In a test across all 50 states and D.C., adding the automation share or the five-factor score to prior trends didn’t improve estimates of 2025 hiring, layoffs, weekly hours or hourly pay.
        </p>
        <p className="mt-3 text-md max-w-3xl">We also checked whether the model could tell us where businesses would shed jobs as they shrank or closed. It didn’t consistently improve those estimates, even when we set aside jobs that involve working close to other people.</p>
        <details className="mt-2 max-w-3xl text-base">
          <summary className="font-semibold cursor-pointer text-accent-text">How we tested the model</summary>
          <div className="space-y-3 mt-3">
            <p>We left out one state at a time, used the others to estimate the change from 2024 to 2025, and compared that estimate with BLS data on <a className="underline" href="https://www.bls.gov/news.release/archives/jltst_07222026.htm">hiring and layoffs</a> and <a className="underline" href="https://www.bls.gov/sae/">hours and earnings</a>. The baseline used the previous year’s change. For layoffs and discharges, all three approaches missed by about 0.12 percentage points on average.</p>
            <p>Results vary by period. For January through September 2026, adding the automation share reduced the average error for private weekly hours by 4.3% and increased it for hourly earnings growth by 7.6%.</p>
            <p>For private employers shrinking or closing, we checked changes in the annual rate of job losses through March 2026. The baseline and each model missed by about 0.33 percentage points on average that year. Excluding jobs where at least half of O*NET responses indicated close physical proximity slightly reduced error in 2026 but increased it in 2024 and 2025. We left the original scores unchanged. <a className="underline" href="https://github.com/mz00m/ai-labor-predictions/blob/main/docs/job-destruction-check.md">BLS job loss results and methods</a></p>
            <p>These are retrospective checks. Some inputs were available only after the period being tested. State results can’t establish county or individual outcomes, or show whether AI caused a change. We saved a separate set of estimates to test against 2027 data when they become available.</p>
            <a className="inline-block underline text-accent-text" href="https://github.com/mz00m/ai-labor-predictions/blob/main/docs/model-validation.md">Results, data and test design</a>
          </div>
        </details>
      </section>
      <div className="border-t border-strong pt-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] opacity-60 mb-2">
          Methodology
        </p>
        <details className="group">
          <summary className="cursor-pointer list-none">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl sm:text-heading-lg font-bold text-[var(--foreground)] leading-tight">
                How we rate jobs and tasks
              </h2>
              <span className="text-base text-[var(--muted)] group-open:hidden">
                Show details &darr;
              </span>
              <span className="text-base text-[var(--muted)] hidden group-open:inline">
                Hide details &uarr;
              </span>
            </div>
            <p className="text-md text-[var(--muted)] leading-relaxed mt-3 max-w-2xl">
              The percentage counts workers in jobs where AI could take over tasks. The five-factor score is a separate way to compare jobs. Neither has been shown to predict layoffs.
            </p>
          </summary>

          <div className="mt-6 space-y-6 max-w-2xl">
            <div className="space-y-2 text-sm text-[var(--muted)] leading-relaxed">
              <h3 className="font-bold text-[var(--foreground)]">What changed on December 12, 2026</h3>
              <p>We replaced approximate job title matches with <a className="underline" href="https://github.com/mz00m/ai-labor-predictions/blob/main/scripts/onet/README.md">official occupation links</a>, corrected two activity categories and removed scores based on insufficient task data. The U.S. resident estimate changed from 36.2% to 40.0% using the same Census counts. This revision reflects a change in the calculation alone.</p>
              <h3 className="font-bold text-[var(--foreground)]">What the percentage means</h3>
              <p>JobsData groups occupations by how AI could change them. A flag means our rules suggest AI could take over some tasks and demand might grow too slowly to offset the change. The percentage counts workers in those occupations. It does not measure anyone’s odds of losing a job.</p>
              <p>Our rule uses technical exposure of at least 5 out of 10 and a demand response below 7. The rule would exclude jobs where physical and interpersonal activities together reach 30% of the importance weight. None of the profiles currently reach that cutoff. This may understate the need for hands-on work. We exclude jobs with a complementarity score of 5 or higher in healthcare, law, education, protective services and community or social services. These cutoffs are assumptions. Adoption speed and worker adaptability affect the separate score below.</p>
              <p>In rank mode, we group similar numbers of places into shades of blue. Each county counts once, regardless of population. The colors can change at very small differences in the estimate. The darkest shade indicates a larger share relative to other places, without a validated threshold for danger.</p>
              <h3 className="font-bold text-[var(--foreground)]">How to compare places</h3>
              <p>All three layers use the same JobsData scores dated {modelDate}. The model holds each occupation’s score constant across places. Local differences reflect the mix of occupations and how much employment the data cover.</p>
              <p>For states and metros, the <a className="underline" href="https://www.bls.gov/oes/tables.htm">May 2025 BLS survey</a> counts jobs at workplaces. Automation shares count jobs whose BLS code links directly to a rated job profile. A profile can cover several related occupations, some with missing activity data. The net risk index also uses the national average for the broader group where possible. Jobs without either score are excluded.</p>
              <p>For counties, the <a className="underline" href={`https://data.census.gov/table/ACSDT5Y${countyYear}.C24010`}>{countyYear - 4}–{countyYear} American Community Survey</a> estimates the number of employed civilian residents aged 16 or older. We match broad Census groups to the closest groups in the Occupational Outlook Handbook. Their boundaries can differ. We apply the national mix of rated titles to the full count in each group. We split computer and math jobs, and the combined arts, media and sports group, using national job shares. The Census 90% margin of error describes sampling uncertainty in the total count. It cannot tell us how precise the modeled automation shares are. We flag counts below 1,000 or with a margin larger than 10% of the count. All counties use the same national mix of job titles within each group. Even a share of 100% only means all the titles we could rate in that group were flagged.</p>
              <p>In a comparison of two places, we divide the group’s estimated employment in automation-risk occupations by all classified employment in that place. Subtracting the second place’s share from the first gives the group’s contribution to the gap, in percentage points.</p>
            </div>
            <div className="space-y-2 text-sm text-[var(--muted)] leading-relaxed">
              <h3 className="font-bold text-[var(--foreground)]">How the separate net risk score works</h3>
              <p>The map adds technical exposure (30%) and adoption speed (20%) to the pressure score. Worker adaptability (15%), demand response (15%) and complementarity (20%) reduce it. We reverse the last three ratings before weighting and show the result out of 100. A score of 65 means 65 points, with no corresponding job-loss probability.</p>
              <p>The job pages and the map use the same scores. <a href="https://github.com/karpathy/jobs" className="underline">Gemini’s ratings</a> are judgments about AI capability. We use occupation codes from the <a className="underline" href="https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm">2025 BLS employment matrix</a> to link job profiles to <a href="https://www.onetcenter.org/database.html" className="underline">O*NET 31.0</a> work activities and combine related titles using national employment weights.</p>
              <p>We could score {rated} of {rated + unrated} civilian profiles. For {partial} of them, activity ratings cover only part of the profile. We exclude the {unrated} profiles where available ratings cover less than half of employment. This cutoff is a judgment call. We keep those titles searchable. Activity records vary in age. Of the 557 O*NET occupations used, 157 have ratings dated before 2020.</p>
              <p>Changing which job titles count or how tasks are grouped can move the estimate even if employment stays the same. A small change near a cutoff can flip an occupation’s classification. For example, a physician’s job can be flagged because of paperwork and other tasks even when a licensed professional must still deliver care.</p>
            </div>
            <div className="border border-strong rounded-lg divide-y divide-black/[0.06]">
              {DIMENSIONS.map((d) => (
                <div key={d.label} className="px-4 py-3">
                  <div className="flex items-center gap-3 mb-1">
                    <span
                      className="text-2xs font-bold uppercase tracking-widest w-[60px]"
                      style={{ color: d.roleColor }}
                    >
                      {d.role}
                    </span>
                    <span className="text-sm font-semibold text-[var(--foreground)]">
                      {d.label}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--muted)] leading-relaxed pl-[72px]">
                    {d.description}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-2">
                Roll-up
              </h3>
              <ol className="list-decimal list-outside pl-5 space-y-1.5 text-sm text-[var(--muted)] leading-relaxed">
                <li>
                  Each task gets a 0&ndash;100 risk score from technical exposure,
                  assumed adoption pace, expected cost declines and O*NET importance. Task charts use up to 15 activities per occupation with available data.
                </li>
                <li>
                  Task scores are bucketed (low &lt; 33, medium 33&ndash;66, high &gt; 66) and
                  weighted by their O*NET importance ratings. The resulting shares are
                  not estimates of hours worked.
                </li>
                <li>
                  The five factors combine into a score displayed out of 100.
                </li>
                <li>
                  Sector risk is the employment-weighted average of occupation net
                  risk across the rated titles in that job group.
                </li>
              </ol>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-2">
                Why the two county estimates differ
              </h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Our four groups are inspired by the <a className="underline" href="https://cdn.openai.com/pdf/the-ai-jobs-transition-framework_report.pdf">OpenAI Jobs Transition Framework</a>.
                JobsData applies its own rules. For a second estimate, we use the <a className="underline" href="https://openai.com/signals/data-download/">OpenAI Signals v3.0 occupation data</a> from Chatterji and colleagues (<a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
                We group their classifications and 2024 employment weights into 21 job groups and apply them to the same Census counts. We matched one malformed occupation code by title for mathematicians.
                JobsData calculated both county estimates. They show how results depend on the jobs covered, their weights and how each model flags them. They do not form a statistical confidence interval.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-2">
                Counterpoint from the paper (Table 1)
              </h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed mb-3">
                The paper compares changes in unemployment from early 2024 to early 2026.
                The largest rise occurred in the group expected to change least. This comparison does not establish whether AI caused a change or validate individual predictions.
              </p>
              <div className="border border-strong rounded-md text-xs">
                <div className="grid grid-cols-[1.6fr_0.6fr_0.6fr_0.5fr] gap-3 px-3 py-2 font-bold uppercase tracking-widest text-2xs text-[var(--muted)] opacity-70 border-b border-strong">
                  <div>Archetype</div>
                  <div className="text-right">2024 Q1</div>
                  <div className="text-right">2026 Q1</div>
                  <div className="text-right">&Delta;</div>
                </div>
                <div className="divide-y divide-black/[0.04]">
                  <div className="grid grid-cols-[1.6fr_0.6fr_0.6fr_0.5fr] gap-3 px-3 py-1.5">
                    <div>Auto-risk</div>
                    <div className="text-right font-mono">3.1%</div>
                    <div className="text-right font-mono">3.3%</div>
                    <div className="text-right font-mono">+0.2pp</div>
                  </div>
                  <div className="grid grid-cols-[1.6fr_0.6fr_0.6fr_0.5fr] gap-3 px-3 py-1.5">
                    <div>Reorganize</div>
                    <div className="text-right font-mono">2.9%</div>
                    <div className="text-right font-mono">3.2%</div>
                    <div className="text-right font-mono">+0.3pp</div>
                  </div>
                  <div className="grid grid-cols-[1.6fr_0.6fr_0.6fr_0.5fr] gap-3 px-3 py-1.5">
                    <div>Grow with AI</div>
                    <div className="text-right font-mono">2.9%</div>
                    <div className="text-right font-mono">3.4%</div>
                    <div className="text-right font-mono">+0.5pp</div>
                  </div>
                  <div className="grid grid-cols-[1.6fr_0.6fr_0.6fr_0.5fr] gap-3 px-3 py-1.5 bg-amber-50/40">
                    <div className="font-semibold">Less change</div>
                    <div className="text-right font-mono">4.8%</div>
                    <div className="text-right font-mono">5.4%</div>
                    <div className="text-right font-mono font-semibold">+0.6pp</div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-[var(--muted)] leading-relaxed mt-2 italic">
                Figures come from Table 1 of the OpenAI report, based on the Current Population Survey.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-2">
                Capability overhang (Fig. 5)
              </h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                For its higher-risk group, OpenAI estimates that activity associated with observed ChatGPT use covers 22.8% of task time, while theoretical capability covers 91.0%. Both percentages use total task time. The study maps messages to activities without identifying the user’s occupation.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-2">
                Individual ChatGPT messages: OpenAI Signals
              </h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                The optional map layer ranks the 50 states and DC by individual ChatGPT messages
                per capita for the latest shared quarter in the publisher’s rank and topic tables.
                The color scale is based on rank, not the volume gap between places. Topics cover
                both work and nonwork messages. These data do not measure employer adoption or
                show who is using AI in a given occupation.
              </p>
              <p className="text-sm text-[var(--muted)] leading-relaxed mt-2">
                The occupation model does not treat message volume as a measure of automation.
                See the <Link href="/data-sources#openai-individual-signals" className="underline">direct U.S. message series</Link>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <Link
                href="/occupation-exposure"
                className="font-medium text-[var(--accent-text)] hover:underline"
              >
                Explore the five factors &rarr;
              </Link>
              <span className="text-black/[0.15]">|</span>
              <Link
                href="/task-visualizer"
                className="font-medium text-[var(--accent-text)] hover:underline"
              >
                Task visualizer
              </Link>
              <span className="text-black/[0.15]">|</span>
              <Link
                href="/demand-elasticity"
                className="font-medium text-[var(--accent-text)] hover:underline"
              >
                Demand elasticity explainer
              </Link>
              <span className="text-black/[0.15]">|</span>
              <Link
                href="/predictions"
                className="font-medium text-[var(--accent-text)] hover:underline"
              >
                All predictions
              </Link>
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}
