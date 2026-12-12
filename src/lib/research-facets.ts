/** Human-reviewed, entry-specific tags. Do not infer geography from a publisher's address
 * or infer a measured outcome from a headline, keyword, evidence tier or chart association. */
export const topics = {
  hiring: "Hiring and separations",
  "job-search": "Job finding and unemployment",
  postings: "Job postings and requirements",
  employment: "Employment",
  pay: "Pay and earnings",
  adoption: "AI use and adoption",
  tasks: "Tasks and productivity",
} as const;
export const geographies = {
  us: "United States", ca: "Canada", uk: "United Kingdom", jp: "Japan", au: "Australia",
  dk: "Denmark", eu: "Europe", international: "Multiple countries",
} as const;
export const methods = {
  observed: "Measured outcomes",
  postings: "Job posting data",
  survey: "Survey reports of use or intent",
  modeled: "Modeled or projected",
  mixed: "Multiple evidence types",
} as const;

export type Topic = keyof typeof topics;
export type Geography = keyof typeof geographies;
export type Method = keyof typeof methods;
export type ResearchFacets = { topics: readonly Topic[]; geography: Geography; method: Method };

const tags = (geography: Geography, method: Method, ...topics: Topic[]): ResearchFacets =>
  ({ geography, method, topics });

export const reviewedFacets: Readonly<Partial<Record<string, ResearchFacets>>> = {
  "bhardwaj-young-workers-cps-2026": tags("us", "observed", "employment"),
  "anthropic-your-thoughts-on-ai-2026": tags("international", "survey", "tasks"),
  "bls-jolts-oct-2026": tags("us", "observed", "hiring"),
  "bls-jolts-december-2025": tags("us", "observed", "hiring"),
  "tucker-qwi-early-career-hires-2026": tags("us", "observed", "hiring", "employment"),
  "epi-class-of-2026-hires-rate-2026": tags("us", "observed", "hiring", "employment"),
  "linkedin-hood-ai-labor-market-nov-2026": tags("us", "observed", "hiring"),
  "statcan-hiring-separations-ai-exposure-2026": tags("ca", "observed", "hiring", "employment"),
  "raymond-dillon-ai-assisted-programming-2026": tags("international", "observed", "hiring", "employment"),
  "richmond-fed-ai-exposure-job-finding-2026": tags("us", "observed", "job-search"),
  "richmond-fed-aggregate-structural-unemployment-2026": tags("us", "observed", "job-search"),
  "epi-class-of-2026-weaker-market-2026": tags("us", "observed", "job-search"),
  "bls-employment-situation-mar-2026": tags("us", "observed", "employment"),
  "bls-employment-situation-jun-2026": tags("us", "observed", "employment", "job-search"),
  "bls-employment-situation-jul-2026": tags("us", "observed", "employment", "job-search"),
  "bls-employment-situation-aug-2026": tags("us", "observed", "employment", "job-search"),
  "bls-employment-situation-sep-2026": tags("us", "observed", "employment", "job-search"),
  "bls-employment-situation-oct-2026": tags("us", "observed", "employment", "job-search"),
  "bls-employment-situation-nov-2026": tags("us", "observed", "employment", "job-search"),
  "bls-programmer-employment-observed": tags("us", "observed", "employment"),
  "dallas-fed-entry-level-2026": tags("us", "observed", "employment", "job-search"),
  "yale-budgetlab-tracker-dec-2026": tags("us", "observed", "employment", "job-search"),
  "yale-budgetlab-tracker-sep-2026": tags("us", "observed", "employment", "job-search"),
  "brynjolfsson-chandar-chen-2026-08": tags("us", "observed", "employment", "pay"),
  "stripe-economics-young-graduate-wfh-2026": tags("us", "observed", "employment"),
  "revelio-ai-tracker-september-2026": tags("us", "mixed", "employment", "hiring", "postings"),
  "revelio-rpls-global-launch-2026-11": tags("international", "observed", "employment"),
  "indeed-glassdoor-experience-wanted-2026": tags("us", "postings", "postings"),
  "indeed-ai-exposure-advertised-pay-2026": tags("us", "postings", "postings", "pay"),
  "dallasfed-dodini-smith-postings-automation-2026": tags("us", "postings", "postings"),
  "indeed-ai-tracker-2026-11": tags("us", "postings", "postings"),
  "dallas-fed-degrees-for-gpts-2026": tags("us", "observed", "employment", "pay"),
  "orr-tucker-warren-ai-exposed-majors-2026": tags("us", "observed", "employment", "pay"),
  "census-btos-ai-cycle-202624": tags("us", "survey", "adoption"),
  "census-btos-ai-cycle-202623": tags("us", "survey", "adoption"),
  "census-btos-ai-supplement-2026": tags("us", "survey", "adoption", "tasks"),
  "gallup-worker-ai-adoption-2025": tags("us", "survey", "adoption"),
  "fred-rps-genai-q3-2026": tags("us", "survey", "adoption"),
  "strada-entry-level-hiring-ai-2026": tags("us", "survey", "hiring", "adoption"),
  "nyfed-athreya-labor-hiring-2026": tags("us", "survey", "hiring", "adoption"),
  "bls-mlr-ai-employment-projections-2025": tags("us", "modeled", "employment"),
  "bls-employment-projections-2026": tags("us", "modeled", "employment"),
  "statcan-employer-ai-use-2026-q2": tags("ca", "survey", "adoption"),
  "ons-ai-uk-businesses-2026": tags("uk", "survey", "adoption"),
  "rba-major-ai-labour-market-monitoring-2026": tags("au", "mixed", "employment", "hiring", "adoption"),
  "jilpt-workplace-ai-worker-survey-256-2025": tags("jp", "survey", "adoption", "tasks"),
  "oecd-algorithmic-management-employer-survey-2025": tags("international", "survey", "adoption", "tasks"),
};
