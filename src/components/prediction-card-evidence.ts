import { BTOS_SLUG, comparableHistory } from "@/lib/btos-adoption";
import type { EvidenceTier, Prediction, Source } from "@/lib/types";

const BTOS_SOURCE = /^census-btos-ai-(?:biweekly|cycle-|may-)/;

interface SourcedValue {
  value: number;
  label: string;
  context: string;
  source: Source;
}

const studyExamples: Record<string, { id: string; value: number; label: string; context: string }> = {
  "tech-sector-displacement": {
    id: "raymond-dillon-ai-assisted-programming-2026",
    value: -29,
    label: "Quarterly technical hires after Copilot adoption",
    context: "Working-paper estimate after one year for firms induced to adopt by scheduled vendor reviews. The range includes no hiring change; no detectable headcount change.",
  },
  "customer-service-automation": {
    id: "brynjolfsson-li-raymond-qje-2025",
    value: 15,
    label: "More issues resolved per hour with AI assistance",
    context: "Measured at one customer-support firm. Not the share of interactions automated or jobs lost.",
  },
};

const evidenceQuestions: Record<string, string> = {
  "white-collar-professional-displacement": "Task exposure, job postings and payroll employment answer different questions. Exposure alone is not job loss.",
  "tech-sector-displacement": "Hiring and payroll evidence show what happened. Projections ask what could happen next.",
  "creative-industry-displacement": "Freelance marketplace activity, task exposure and roles displaced are different measures.",
  "customer-service-automation": "AI-assisted agents and fully automated interactions are not the same outcome.",
  "education-sector-displacement": "AI use by educators and students does not tell us how many education jobs will change.",
  "healthcare-admin-displacement": "Automation of billing or coding tasks does not establish reductions in administrative staffing.",
  "financial-services-displacement": "Potential automation of finance tasks is not evidence of how many finance jobs have disappeared.",
  "robots-physical-automation-displacement": "Robot deployment, occupational projections and jobs displaced are different measures.",
  "entry-level-wage-impact": "Starting pay, first-year earnings and employment rates are not interchangeable.",
  "freelancer-rate-impact": "Compare changes in pay rates separately from changes in projects, hours or demand.",
  "high-skill-wage-premium": "Wage premiums in job ads and differences in actual pay answer different questions.",
  "ai-business-formation": "Compare the study populations before treating business applications as new employer firms.",
  "genai-work-adoption": "Worker surveys differ in who is asked and how they define AI use. Compare each series on its own terms.",
};

export function predictionCardEvidence(prediction: Prediction, selectedTiers: EvidenceTier[]) {
  const allowed = (tier: EvidenceTier) => selectedTiers.includes(tier);
  const eligibleSources = prediction.sources.filter((source) => allowed(source.evidenceTier));
  const byId = new Map(eligibleSources.map((source) => [source.id, source]));
  const eligibleHist = prediction.history.filter((point) => allowed(point.evidenceTier));
  const sortedBtos = prediction.slug === BTOS_SLUG && prediction.trendComparable !== false
    ? comparableHistory(prediction).filter((point) => allowed(point.evidenceTier)
      && point.dataType === "observed" && point.metricType === "survey" && !point.isProxy
      && Number.isFinite(point.value) && point.value >= 0 && point.value <= 100
      && point.sourceIds.length === 1 && BTOS_SOURCE.test(point.sourceIds[0]) && byId.has(point.sourceIds[0]))
      .sort((a, b) => a.date.localeCompare(b.date))
    : [];
  // Never render duplicate dates as a pair of contemporaneous values on one line.
  const comparable = new Set(sortedBtos.map((point) => point.date)).size === sortedBtos.length ? sortedBtos : [];
  let headline: SourcedValue | undefined;
  const latest = comparable[comparable.length - 1];
  if (latest) {
    const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
      .format(new Date(latest.date + "T00:00:00Z"));
    headline = {
      value: latest.value,
      label: "U.S. nonfarm employer businesses using AI in any business function",
      context: "Census BTOS · Two weeks through " + day,
      source: byId.get(latest.sourceIds[0])!,
    };
  } else if (prediction.slug === "genai-work-adoption") {
    // A single, identified release; the other surveys on the page are not one series.
    const source = byId.get("fred-rps-genai-q3-2026");
    const point = eligibleHist.find((p) => p.dataType === "observed" && !p.isProxy && Number.isFinite(p.value) && p.value >= 0 && p.value <= 100 && p.sourceIds.length === 1 && p.sourceIds[0] === "fred-rps-genai-q3-2026");
    if (source && point) headline = {
      value: point.value,
      label: "Employed U.S. adults ages 18–64 who reported using generative AI for work",
      context: "Real-Time Population Survey via FRED · Q3 2026",
      source,
    };
  } else {
    const study = studyExamples[prediction.slug];
    const source = study && byId.get(study.id);
    if (source) headline = { ...study, source };
  }
  // These are entry counts, not pooled estimates, mutually comparable samples, or an independent-study count.
  const records = [
    { label: "Measured and reported", count: eligibleHist.filter((p) => p.dataType === "observed" && !p.isProxy && p.metricType !== "projection").length },
    { label: "Projections", count: eligibleHist.filter((p) => p.dataType === "projected" && !p.isProxy).length },
    { label: "Proxies and other estimates", count: eligibleHist.filter((p) => p.isProxy || !p.dataType || (p.dataType === "observed" && p.metricType === "projection")).length },
  ].filter((r) => r.count);
  return {
    headline, comparable, records, sourceCount: eligibleSources.length,
    takeaway: evidenceQuestions[prediction.slug] ?? "Compare who and what each source measures before drawing a single conclusion.",
  };
}
