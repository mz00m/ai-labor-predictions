import { getPredictionBySlug } from "../data-loader";

const EARLY_CAREER_EXPLANATION =
  "The **19% is a relative shortfall, not 19 percentage points or 19% of jobs lost**. In Stanford and ADP’s August 2026 study, using payroll data through June 2026, employment for 22–25-year-olds in the most AI-exposed jobs was 19% below where it would have been if it had grown at the same pace as employment for peers in the least-exposed jobs. That comparison does not tell us how much of the gap AI caused. [Stanford/ADP study](https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/)";

/** Keep exact, repeatedly misunderstood numbers grounded without making Gob a general FAQ bot. */
export function getVerifiedExplanation(question: string): string | undefined {
  const q = question.toLowerCase().trim();
  // Leave compound and role-specific questions to the evidence-based assistant.
  if (q.length > 230 || /\b(?:compare with|versus|personally|my role|for my job)\b/.test(q)) return;

  const youth = /\b(?:early[ -]career|young workers?|junior workers?|22\s*[–-]\s*25|stanford|adp)\b/.test(q);
  if (youth && /\b19\s*(?:%|percent)/.test(q) && /\b(?:mean|explain|gap|shortfall|lost|decline|measure|definition)\b/.test(q)) {
    return EARLY_CAREER_EXPLANATION;
  }

  const displacement = /\b(?:job loss|job losses|jobs lost|jobs? displaced|displacement|lost jobs)\b/.test(q);
  if (displacement && /\b1\.4\s*(?:%|percent)/.test(q) && /\b(?:mean|actual(?:ly)?|measured|observed|2030|forecast|projected|explain)\b/.test(q)) {
    const prediction = getPredictionBySlug("overall-us-displacement");
    if (prediction?.currentValue !== 1.4) return;
    return "The **1.4% is not a count of U.S. jobs already lost to AI**. It’s a retired site statistic that blended observed indicators with projections and proxies. The [current employment page](https://jobsdata.ai/predictions/overall-us-displacement) separates those measures instead of reporting one figure. Separate labor-market research [from Yale’s Budget Lab](https://budgetlab.yale.edu/research/ai-probably-not-yet-reason-labor-market-weakening) found no clear economy-wide effect in the period it studied; that doesn’t mean no workers were affected.";
  }
}
