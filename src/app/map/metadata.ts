import type { Metadata } from "next";
import { metricFor, modelScore, viewFor, flowLabels, isFlow } from "@/components/map/regionalMetrics";
import { period, firmYear, flowRate, formatRate, flowIntro } from "@/components/map/job-flow-data";
import states from "@/data/risk/state-risk.json";
import metros from "@/data/regional/msa-summary.json";
import counties from "@/data/risk/county-risk.json";
import signals from "@/data/risk/state-chatgpt-use.json";

type Query = Record<string, string | string[] | undefined>;

const titles = {
  ...flowLabels,
  atRiskShare: "Task automation potential",
  netRisk: "Five-factor score",
  pctHigh: "High-risk task weight",
  chatgptUse: "ChatGPT use per capita",
};

const percent = (n: number) => (Math.round(n * 10) / 10).toFixed(1) + "%";

// Keep link previews and the image route on the same validated selection.
export function mapPreview(query: Query) {
  const view = viewFor(
    Array.isArray(query.view) ? query.view[0] : query.view,
    typeof query.id === "string" ? query.id : null,
  );
  const metric = metricFor(view, typeof query.metric === "string" ? query.metric : null);
  const scale = (!isFlow(metric) && query.scale === "absolute") || query.scale === "stretched" ? query.scale : "quantile";
  const scope = { country: "States and D.C.", metro: "Metro areas", county: "Counties" }[view];
  const source = metric === "newFirms" ? "Census BDS · March " + firmYear
    : isFlow(metric) ? "Census QWI · " + period
    : metric === "chatgptUse"
    ? `OpenAI Signals · Q${Math.ceil(Number(signals.quarter.slice(5, 7)) / 3)} ${signals.quarter.slice(0, 4)}`
    : view === "county" ? `Census ACS · ${counties.year - 4}–${counties.year}` : "BLS OEWS · May 2025";
  const detail = {
    jobGain: flowIntro.jobGain + " All causes included.",
    jobLoss: flowIntro.jobLoss + " All causes included.",
    hiring: flowIntro.hiring + " All causes included.",
    newFirms: flowIntro.newFirms + " All causes included.",
    atRiskShare: view === "county"
      ? "Estimated share of employed residents in occupations flagged for task automation, based on broad occupation groups."
      : "Share of jobs in occupations flagged for task automation among directly matched jobs.",
    netRisk: view === "county"
      ? "Model score weighted by the occupation groups of employed residents."
      : "Model score weighted by covered jobs, including occupation-group estimates.",
    pctHigh: "Share of task importance rated high risk, weighted by directly matched jobs.",
    chatgptUse: "State rank by individual ChatGPT messages per resident. Rank 1 is highest.",
  }[metric];

  function region(id: Query[string]) {
    if (typeof id !== "string") return null;
    const row = view === "country" ? states.states.find(s => s.fips === id)
      : view === "metro" ? metros.areas.find(m => m.cbsa === id)
      : counties.counties.find(c => c.fips === id);
    if (!row) return null;
    const name = "name" in row ? row.name : row.title;
    let value = "No data";
    if (isFlow(metric)) {
      value = formatRate(flowRate(id, metric), metric);
    } else if (metric === "chatgptUse" && "abbr" in row) {
      const item = signals.states.find(s => s.stateCode === row.abbr);
      if (item) value = `#${item.rank}`;
    } else if (metric === "pctHigh" && "weightedPctHighRiskTime" in row) {
      value = percent(row.weightedPctHighRiskTime);
    } else if (metric === "netRisk") {
      const score = modelScore(row);
      if (Number.isFinite(score)) value = `${score}/100`;
    } else if (metric === "atRiskShare" && row.archetypeMix) {
      value = percent(row.archetypeMix["automation-risk"] * 100);
    }
    return { id, name, value };
  }

  const primary = region(query.id);
  const peer = primary && query.peer !== primary.id ? region(query.peer) : null;
  const areas = [primary, peer].filter(area => area !== null);
  const params = new URLSearchParams({ view, metric, scale });
  if (primary) params.set("id", primary.id);
  if (peer) params.set("peer", peer.id);
  return { scope, source, detail, areas, title: titles[metric], params };
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<Query> }): Promise<Metadata> {
  const { scope, source, detail, areas, title: metric, params } = mapPreview(await searchParams);
  const title = `${metric} · ${areas.map(a => a.name).join(" vs. ") || scope}`;
  const stats = areas.map(a => `${a.name} ${a.value}`).join(" · ");
  const description = [stats, detail, source].filter(Boolean).join(" · ");
  const image = { url: `/map/og?${params}`, width: 1200, height: 630, type: "image/png", alt: `${metric} · ${description}` };
  return {
    title, description,
    alternates: { canonical: "/map" },
    openGraph: {
      title, description, type: "website", siteName: "jobsdata.ai", url: `https://jobsdata.ai/map?${params}`,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
