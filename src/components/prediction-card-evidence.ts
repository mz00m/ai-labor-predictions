import { BTOS_SLUG } from "@/lib/btos-adoption";
import { chartSeries } from "@/lib/prediction-series";
import type { EvidenceTier, Prediction, Source } from "@/lib/types";


interface SourcedValue {
  value: number;
  label: string;
  context: string;
  source: Source;
}

const studyExamples: Record<string, { id: string; value: number; label: string; context: string }> = {
  "workforce-ai-exposure": {
    id: "pew-workers-ai-exposure-2023",
    value: 19,
    label: "of U.S. workers held jobs in Pew’s highest AI exposure group",
    context: "2022 employment · AI could help with or take over key tasks.",
  },
  "workforce-ai-use": {
    id: "hartley-genai-labor-2026",
    value: 38.3,
    label: "of U.S. workers surveyed said they used a large language model",
    context: "Hartley and colleagues · December 2025",
  },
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
  "education-sector-displacement": "The U.S. expects little change in teacher assistant jobs over the next decade.",
  "workforce-ai-exposure": "Researchers count workers, tasks and occupations in different ways.",
  "workforce-ai-use": "An AI task can turn up in chat logs even when few workers use AI.",
  "earnings-call-ai-mentions": "An investor question counts as a mention, even if a company has no plans to use AI.",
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
  const series = chartSeries(prediction).filter(p => allowed(p.evidenceTier));
  const comparable = prediction.slug === BTOS_SLUG ? series : [];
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
    const point = series.at(-1);
    const source = point && byId.get(point.sourceIds[0]);
    if (source && point) headline = {
      value: point.value,
      label: "of U.S. workers ages 18–64 said they used generative AI on the job",
      context: "Real-Time Population Survey · " + new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(point.date)),
      source,
    };
  } else {
    const call = prediction.slug === "earnings-call-ai-mentions" ? series.at(-1) : undefined;
    if (call) headline = {
      value: call.value,
      label: "of S&P 500 earnings calls mentioned AI",
      context: "FactSet · Reporting period ending " + call.date,
      source: byId.get(call.sourceIds[0])!,
    };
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
