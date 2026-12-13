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
    label: "Estimated change in tech hiring a year after firms adopted Copilot",
    context: "One study of quarterly hiring at firms that adopted after vendor reviews. The estimate could also fit no change.",
  },
  "customer-service-automation": {
    id: "brynjolfsson-li-raymond-qje-2025",
    value: 15,
    label: "More cases solved per hour with AI",
    context: "Researchers tracked support agents at one company.",
  },
};

const evidenceQuestions: Record<string, string> = {
  "white-collar-professional-displacement": "AI can review a contract. A lawyer still has to decide what to negotiate.",
  "tech-sector-displacement": "Hiring can slow even when the number of employees stays the same.",
  "customer-service-automation": "AI can help an agent reply or handle the entire case.",
  "education-sector-displacement": "Forecasts differ for teachers and classroom aides.",
  "healthcare-admin-displacement": "Federal forecasts point to fewer medical transcriptionists and more records specialists.",
  "financial-services-displacement": "A survey of finance firms and a forecast for financial specialists both point to fewer jobs.",
  "robots-physical-automation-displacement": "A robot that works on a factory floor may need help in a crowded store.",
  "entry-level-wage-impact": "Graduates in fields where AI can do more tasks lost ground on pay in several studies.",
  "freelancer-rate-impact": "Freelancers can earn less each month even if their hourly rate stays the same.",
  "high-skill-wage-premium": "Employers often offer higher pay for AI skills. The gap is smaller in studies of actual earnings.",
  "ai-business-formation": "More startups opened in fields where generative AI can help with daily work.",
  "genai-work-adoption": "Compare how often people use AI at work and in daily life.",
  "ai-adoption-rate": "The Census Bureau asks employers if they used AI in the past two weeks.",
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
      label: "of U.S. employers used AI in the past two weeks",
      context: "Census Bureau · Excludes farms · Through " + day,
      source: byId.get(latest.sourceIds[0])!,
    };
  } else if (prediction.slug === "genai-work-adoption") {
    // A single, identified release; the other surveys on the page are not one series.
    const source = byId.get("fred-rps-genai-q3-2026");
    const point = eligibleHist.find((p) => p.dataType === "observed" && !p.isProxy && Number.isFinite(p.value) && p.value >= 0 && p.value <= 100 && p.sourceIds.length === 1 && p.sourceIds[0] === "fred-rps-genai-q3-2026");
    if (source && point) headline = {
      value: point.value,
      label: "of U.S. workers ages 18–64 said they used generative AI on the job",
      context: "Real-Time Population Survey · August 2026",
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
    takeaway: evidenceQuestions[prediction.slug] ?? "Choose a study to see what it measured.",
  };
}
