import { getPredictionBySlug } from "../data-loader";

const EARLY_CAREER_EXPLANATION =
  "The **19% gap** compares two groups of workers ages 22 to 25. For every 100 jobs expected if employment had grown at the same pace as in the least-exposed jobs, there were 81 in the most exposed jobs. The [Stanford/ADP study](https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/) used payrolls through June 2026. It can’t tell us how much of the gap AI caused.";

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
    return "We don’t know how many U.S. jobs AI has replaced. **We retired the 1.4% figure** because it mixed forecasts with actual results. [See the employment research](https://jobsdata.ai/predictions/overall-us-displacement) · [Yale’s analysis](https://budgetlab.yale.edu/research/ai-probably-not-yet-reason-labor-market-weakening)";
  }
}
