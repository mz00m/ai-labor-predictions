"use client";

import { DEPLOYMENT_OVERHEAD, JOB_PROFILES } from "@/data/job-tasks";
import { CATEGORY_ADOPTION_LAG, TASK_CATEGORY_META, type TaskCategory } from "@/data/task-categories";

const tasks = JOB_PROFILES.flatMap(job => job.tasks);
const categoryRates = (Object.keys(TASK_CATEGORY_META) as TaskCategory[]).map(key => {
  const rates = tasks.filter(task => task.category === key).map(task => task.costDeclineRate);
  return {
    label: TASK_CATEGORY_META[key].label,
    low: Number((100 * Math.min(...rates)).toFixed(1)),
    high: Number((100 * Math.max(...rates)).toFixed(1)),
    lag: CATEGORY_ADOPTION_LAG[key],
  };
});

export default function MethodologySection() {
  return (
    <div className="mt-12 pt-8 border-t border-card">
      <details>
        <summary className="cursor-pointer text-lg font-semibold text-[var(--accent-text)] mb-4">
          How we estimate costs and dates
        </summary>
        <div className="space-y-6 max-w-3xl">
          <p className="text-base text-[var(--foreground)] leading-relaxed">
            For each task, we compare the cost of using AI for an hour with an hour’s pay. Employers may need extra time to train staff or check quality.
          </p>

        {/* Step 1: How we decouple tasks from jobs */}
        <div>
          <h4 className="text-md font-semibold text-[var(--foreground)] mb-2">
            How we choose tasks
          </h4>
          <p className="text-base text-[var(--muted)] leading-relaxed mb-3">
            A financial analyst might gather data, draft a report and advise clients. We estimate costs separately for each task.
          </p>

          <div className="space-y-3 text-sm">
            {/* Layer 1: O*NET */}
            <div className="rounded-lg border border-card p-4">
              <div className="flex items-start gap-3">
                <span className="text-[var(--foreground)] font-bold text-md shrink-0 w-6 h-6 rounded-full bg-black/[0.04] flex items-center justify-center">1</span>
                <div>
                  <p className="font-semibold text-[var(--foreground)] mb-1">
                    How we group work activities
                  </p>
                  <p className="text-[var(--muted)] mb-2">
                    The U.S. Department of Labor&apos;s{" "}
                    <a
                      href="https://www.onetonline.org/find/descriptor/browse/4.A/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-[var(--foreground)]"
                    >
                      Occupational Information Network (O*NET)
                    </a>{" "}
                    describes work using 41 activities across four areas.
                  </p>
                  <ul className="text-[var(--muted)] space-y-0.5 ml-4 list-disc list-outside">
                    <li><strong className="text-[var(--foreground)]">Information Input</strong>. Observing, gathering, monitoring data</li>
                    <li><strong className="text-[var(--foreground)]">Mental Processes</strong>. Analyzing, deciding, evaluating, planning</li>
                    <li><strong className="text-[var(--foreground)]">Work Output</strong>. Physical activity, operating equipment, handling objects</li>
                    <li><strong className="text-[var(--foreground)]">Interacting with Others</strong>. Communicating, leading, coordinating, negotiating</li>
                  </ul>
                  <p className="text-[var(--muted)] mt-2">
                    We map these 41 activities into 8 task categories (information processing, communication,
                    analysis, creative, coordination, physical, interpersonal, technical) and estimate what share
                    of a workday each might take. JobsData sets those hours and the AI cost assumptions. O*NET rates how important activities are. It doesn’t track time on the clock. The{" "}
                    <a
                      href="https://www.pewresearch.org/social-trends/2023/07/26/2023-ai-and-jobs-methodology-for-onet-analysis/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-[var(--foreground)]"
                    >
                      Pew Research Center methodology
                    </a>{" "}
                    for mapping O*NET activities to AI exposure informed our category design.
                  </p>
                </div>
              </div>
            </div>

            {/* Layer 2: BLS wages + employment */}
            <div className="rounded-lg border border-card p-4">
              <div className="flex items-start gap-3">
                <span className="text-[var(--foreground)] font-bold text-md shrink-0 w-6 h-6 rounded-full bg-black/[0.04] flex items-center justify-center">2</span>
                <div>
                  <p className="font-semibold text-[var(--foreground)] mb-1">
                    Where the pay and employment figures come from
                  </p>
                  <p className="text-[var(--muted)] mb-2">
                    The Bureau of Labor Statistics&apos;{" "}
                    <a
                      href="https://www.bls.gov/oes/2025/may/oes_nat.htm"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-[var(--foreground)]"
                    >
                      Occupational Employment and Wage Statistics (OEWS)
                    </a>{" "}
                    covers about 155.5 million U.S. payroll jobs in May 2025. We compare median hourly pay for 22 groups with an estimate of AI costs.
                    Pay and hours in individual job examples are illustrative. A lower cost alone can’t tell us whether a company will adopt AI.
                  </p>
                  <p className="text-[var(--muted)]">
                    Gender composition comes from the{" "}
                    <a
                      href="https://www.bls.gov/cps/cpsaat11.htm"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-[var(--foreground)]"
                    >
                      Current Population Survey (CPS) 2025 annual averages
                    </a>{" "}
                    (Table 11). It counts people age 16 and older, including the self-employed. We use the survey’s own counts to weight the gender comparison. The 2025 average covers 11 months because BLS collected no October data.
                  </p>
                </div>
              </div>
            </div>

            {/* Layer 3: AI exposure validation */}
            <div className="rounded-lg border border-card p-4">
              <div className="flex items-start gap-3">
                <span className="text-[var(--foreground)] font-bold text-md shrink-0 w-6 h-6 rounded-full bg-black/[0.04] flex items-center justify-center">3</span>
                <div>
                  <p className="font-semibold text-[var(--foreground)] mb-1">
                    How our assumptions compare with studies
                  </p>
                  <p className="text-[var(--muted)] mb-2">
                    Studies use different definitions of exposure. Their results give context for the scores, but they don’t test our cost estimates.
                  </p>
                  <ul className="text-[var(--muted)] space-y-1 ml-4 list-disc list-outside">
                    <li>
                      <a
                        href="https://budgetlab.yale.edu/research/labor-market-ai-exposure-what-do-we-know"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-[var(--foreground)]"
                      >
                        Yale Budget Lab (Gimbel et al., 2026)
                      </a>{" "}
                     compared six measures across 778 occupations. We use the spread between measures to indicate how much they disagree.
                    </li>
                    <li>
                      <a
                        href="https://github.com/karpathy/jobs"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-[var(--foreground)]"
                      >
                        Andrej Karpathy’s jobs dataset
                      </a>{" "}
                      provides Gemini ratings of AI exposure for the five-factor score. The score also uses
                      O*NET activities, pay, education and an assumed response to lower prices. It stays
                      fixed when the sliders change. <a href="/occupation-exposure#methodology" className="underline">How we calculate it</a>
                    </li>
                    <li>
                      <a
                        href="https://arxiv.org/abs/2303.10130"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-[var(--foreground)]"
                      >
                        Eloundou et al. (2024). GPTs are GPTs
                      </a>{" "}
                     estimated that language models could affect at least 10% of tasks for about 80% of U.S. workers.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-card p-4">
              <div className="flex items-start gap-3">
                <span className="text-[var(--foreground)] font-bold text-md shrink-0 w-6 h-6 rounded-full bg-black/[0.04] flex items-center justify-center">4</span>
                <div>
                  <p className="font-semibold text-[var(--foreground)] mb-1">How long might adoption take?</p>
                  <p className="text-[var(--muted)]">
                    We assume employers need time to train people, check quality and change procedures. The industry slider multiplies the delay for each type of task. At 0.5, employers take half the usual time in this scenario. At 2, they take twice as long.
                  </p>
                  <a className="inline-block mt-2 underline text-accent-text" href="https://github.com/mz00m/ai-labor-predictions/blob/main/src/data/industry-adoption-speed.ts">See the industry assumptions</a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Observed adoption overlay */}
        <div className="rounded-xl border border-[#6366F1]/20 bg-accent/[0.04] p-5">
          <h4 className="text-base font-bold text-accent uppercase tracking-wide mb-2">
            What Claude usage does (and doesn&rsquo;t) show
          </h4>
          <p className="text-base text-[var(--muted)] leading-relaxed mb-2">
            In the{" "}
            <a
              href="https://www.anthropic.com/research/economic-index-march-2026-report"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[var(--foreground)]"
            >
              March 2026 Anthropic Economic Index
            </a>, Claude activity covered at least a quarter of listed task
            categories in <strong className="text-[var(--foreground)]">49% of occupations</strong>.
            That measures breadth in one provider&rsquo;s sample, not how often
            workers use AI or how many working hours it covers.
          </p>
          <p className="text-sm text-[var(--muted)]">
            The hourly wage associated with the observed mix of tasks fell from
            $49.30 to $47.90. That&rsquo;s a change in the mix of tasks, not a cut
            in anyone&rsquo;s pay. Neither figure validates this tool&rsquo;s cost
            crossover or measures jobs replaced.
          </p>
        </div>

        <section className="space-y-3 text-md text-slate-700">
          <h3 className="font-bold text-lg text-heading">When could AI cost less than an hour of work?</h3>
          <p>
            For each task, JobsData assumes a starting cost and an annual decline. We multiply the starting cost by {DEPLOYMENT_OVERHEAD} to allow for setup, review and mistakes. We hold the hourly wage fixed. These are assumptions for exploring possible outcomes.
          </p>
          <p>
            Starting in 2026, we check each year through 2046. The first year the estimated cost is at or below the wage is the date beside the task. If that never happens within the model, we leave the date open.
          </p>
          <div className="border-l-2 border-indigo-300 pl-4">
            <strong>Example</strong>
            <p>Suppose AI starts at $12 per hour before setup and review. At {DEPLOYMENT_OVERHEAD} times that cost, the total starts at ${12 * DEPLOYMENT_OVERHEAD}. A 40% decline brings it to ${(12 * DEPLOYMENT_OVERHEAD * 0.6).toFixed(2)} in 2027. That would put it below a $40 hourly wage.</p>
          </div>
          <p>
            Moving the time sliders changes the average cost and your score. The cost of an hour of each task stays the same. The separate token example shows how a model provider might bill for reading and writing text.
          </p>
          <details>
            <summary className="cursor-pointer py-2 text-accent-text font-semibold">Compare assumptions for eight kinds of work</summary>
            <p className="mb-3">The range covers the smallest and largest cost declines assumed across our sample tasks. Delays are in years before the industry adjustment.</p>
            <table className="w-full text-sm text-right tabular-nums">
              <caption className="sr-only">JobsData cost and adoption assumptions by task group</caption>
              <thead><tr><th scope="col" className="text-left">Task group</th><th scope="col">Annual decline</th><th scope="col">Delay</th></tr></thead>
              <tbody>
                {categoryRates.map(({ label, low, high, lag }) => (
                  <tr key={label} className="border-t border-card">
                    <th scope="row" className="text-left py-2 pr-2 font-medium">{label}</th>
                    <td>{low === high ? low : `${low}–${high}`}%</td>
                    <td>{lag}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3">
              <a className="underline text-accent-text" href="https://github.com/mz00m/ai-labor-predictions/blob/main/src/data/job-tasks.ts">Task assumptions and formulas</a>{" · "}
              <a className="underline text-accent-text" href="https://github.com/mz00m/ai-labor-predictions/blob/main/src/data/task-categories.ts">Adoption delays</a>
            </p>
          </details>
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold text-lg">How much do exposure measures agree?</h3>
          <p className="text-md text-slate-700">
            In the economy view, we show how widely the six exposure measures differ after putting them on the same scale. We call the disagreement low when the variance is below 0.3, moderate from 0.3 to below 0.5, and high at 0.5 or more. These labels tell us how similar the ratings are. They can’t tell us whether a forecast will come true.
          </p>
        </section>

        <section className="space-y-3 text-md text-slate-700">
          <h3 className="font-semibold text-lg">How hard could it be to switch jobs?</h3>
          <p>
            <a className="underline text-accent-text" href="https://www.nber.org/papers/w34705">Manning and Aguirre (2026)</a> looked at savings, transferable skills, access to nearby jobs and age across 356 occupations. They estimated that 6.1 million workers, or 4.2% of their sample, were in occupations with high exposure and limited resources to change jobs.
          </p>
          <p>
            JobsData adapted those occupation groups to the examples here. The rating describes broad patterns and can’t account for your own savings, experience or location. The national five-factor score uses pay and education for its separate adaptability rating.
          </p>
        </section>
        <section className="space-y-3 text-md text-slate-700">
          <h3 className="font-semibold text-lg">What could change the result?</h3>
          <p>
            A cheaper tool still needs to meet quality, safety and legal requirements. If AI handles a first draft, a reviewer may spend more time checking the details. <a className="underline text-accent-text" href="https://www.nber.org/papers/w34639">Gans and Goldfarb (2026)</a> explain how improving one task can make the others more valuable.
          </p>
          <p>
            Lower prices could also bring in <a className="underline text-accent-text" href="/demand-elasticity">new customers</a>. A firm might use the time saved to serve them. The task estimates alone can’t tell us how many workers a firm will hire or retain.
          </p>
        </section>

        {/* Sources */}
        <div>
          <h4 className="text-md font-semibold text-[var(--foreground)] mb-2">Sources</h4>
          <ul className="text-base text-slate-700 leading-relaxed space-y-2">
            <li>
              <a href="https://www.onetonline.org/" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                O*NET OnLine. Occupational Information Network (U.S. Department of Labor)
              </a>
            </li>
            <li>
              <a href="https://www.bls.gov/oes/2025/may/oes_nat.htm" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Bureau of Labor Statistics. Occupational Employment and Wage Statistics, May 2025
              </a>
            </li>
            <li>
              <a href="https://www.bls.gov/cps/cpsaat11.htm" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Bureau of Labor Statistics. Current Population Survey 2025 (Table 11, gender by occupation)
              </a>
            </li>
            <li>
              <a href="https://budgetlab.yale.edu/research/labor-market-ai-exposure-what-do-we-know" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Yale Budget Lab (Gimbel et al., 2026): &quot;Labor Market AI Exposure: What Do We Know?&quot;. 6 exposure metrics across 778 occupations
              </a>
            </li>
            <li>
              <a href="https://github.com/karpathy/jobs" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Andrej Karpathy’s jobs dataset · Gemini exposure ratings for the national five-factor score
              </a>
            </li>
            <li>
              <a href="https://arxiv.org/abs/2303.10130" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Eloundou et al. (2024): &quot;GPTs are GPTs&quot;. Foundational AI task exposure study (OpenAI/UPenn)
              </a>
            </li>
            <li>
              <a href="https://github.com/CharlesD353/ai-labour-calculator" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Dillon (2025): &quot;AI Labour Calculator&quot;. Task tier compute requirements, S-curve substitutability model
              </a>
            </li>
            <li>
              <a href="https://epoch.ai/blog/trends-in-the-dollar-training-cost-of-machine-learning-systems" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Epoch AI · What it costs to train machine learning systems
              </a>
            </li>
            <li>
              <a href="https://aiindex.stanford.edu/report/" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Stanford HAI · AI Index reports on model performance and costs
              </a>
            </li>
            <li>
              <a href="https://a16z.com/llmflation-llm-inference-cost/" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                a16z · LLMflation and the changing cost of inference
              </a>
            </li>
            <li>
              <a href="https://www.pewresearch.org/social-trends/2023/07/26/2023-ai-and-jobs-methodology-for-onet-analysis/" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Pew Research Center. Methodology for mapping O*NET activities to AI exposure
              </a>
            </li>
            <li>
              <a href="https://arxiv.org/html/2510.13369v1" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Moravec&apos;s Paradox Applied to Labor Markets. Why physical tasks are harder to automate than cognitive ones
              </a>
            </li>
            <li>
              <a href="https://www.anthropic.com/research/economic-index-march-2026-report" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Anthropic Economic Index: Learning Curves (March 2026). Observed AI usage across occupations, task value trends, learning curve data
              </a>
            </li>
            <li>
              <a href="https://www.nber.org/papers/w34705" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Manning &amp; Aguirre (2026): &quot;How Adaptable Are American Workers to AI-Induced Job Displacement?&quot;. Adaptive capacity index for 356 occupations (NBER w34705)
              </a>
            </li>
            <li>
              <a href="https://www.nber.org/papers/w34639" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Gans &amp; Goldfarb (2026): &quot;O-Ring Automation&quot;. Multiplicative task structure and firm incentive to fully automate low-dimensional jobs
              </a>
            </li>
            <li>
              <a href="https://aleximas.substack.com/p/how-will-ai-driven-automation-actually" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">
                Imas &amp; Shukla (2026): &quot;Ghosts of Electricity&quot;. Practical implications of O-Ring automation for trucking, warehousing, and knowledge work
              </a>
            </li>
          </ul>
        </div>

        </div>
      </details>
    </div>
  );
}
