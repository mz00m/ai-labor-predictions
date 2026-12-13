import recurring from "@/data/recurring-sources.json";
import catalog from "@/data/confirmed-sources.json";
import downloads from "@/data/signals/monthly_downloads.json";
import payroll from "@/data/signals/bls_employment.json";
import { getAllPredictions } from "./data-loader";
import { chartTitle } from "@/app/predictions/chart-copy";

const releases: Record<string, { url?: string; datePublished: string; title: string; _action?: string }> = catalog.sources;
const charts = new Map(getAllPredictions().map(p => [p.slug, chartTitle(p)]));
const tools: Record<string, [string, string]> = {
  "bls-jolts": ["/predictions/labor-market-watch", "Hiring and layoffs"],
  "bls-cps-table11": ["/task-visualizer/economy?tab=gender", "Women and men by occupation"],
  "bls-ooh": ["/jobs", "Job profiles"],
  "bls-oews": ["/map", "State and metro map"],
  "census-acs-5yr": ["/map?view=county", "County map"],
  "onet-database": ["/task-visualizer", "Compare daily tasks"],
  "bls-qcew": ["/model", "Industry scenarios"],
  "artificial-analysis-index": ["/model", "AI cost assumptions"],
  "openai-signals": ["#openai-individual-signals", "U.S. message data"],
  "ramp-ai-velocity": ["/weekly/2026-12-12", "November 2026 payments"],
};

export const intervals: Record<string, [string, number]> = {
  biweekly: ["Every two weeks", 30], monthly: ["Monthly", 60],
  quarterly: ["Quarterly", 120], semiannual: ["Twice a year", 240],
  annual: ["Yearly", 400], biennial: ["Every two years", 800], continuous: ["Ongoing", 120],
};

// An editorial check is distinct from a publication. A check can be newer
// than an old annual release even if there are no new figures to ingest.
export function needsReview(cadence: string, recorded: string, checked: string | undefined, now: number) {
  const days = intervals[cadence]?.[1];
  const lastTouch = Math.max(Date.parse(recorded), Date.parse(checked ?? recorded));
  return !days || !Number.isFinite(lastTouch) || lastTouch > now || now - lastTouch >= days * 86_400_000;
}

function fileCoverage(id: string) {
  if (id === "signals-bls-ces-industry") {
    const months = payroll.series.map(s => s.data.at(-1)?.month);
    return {
      date: payroll.fetchedAt.slice(0, 10),
      coverage: [...new Set(months)].sort().map(m => months.filter(v => v === m).length + " series through " + (m ?? "an unknown month")).join(" · "),
    };
  }
  const source = id === "signals-pypi-downloads" ? "pypi" : id === "signals-npm-downloads" ? "npm" : null;
  if (!source) return;
  const packages = downloads.packages.filter(p => p.source === source);
  const month = packages[0]?.data.map(d => d.month).filter(m => packages.every(p => p.data.some(d => d.month === m))).sort().at(-1);
  return { date: downloads.fetchedAt.slice(0, 10), coverage: month ? `${packages.length} packages through ${month}` : "No shared month" };
}

export function recurringEvidence(now = Date.now()) {
  return recurring.series.map(s => {
    const record = releases[s.lastIngested.sourceId];
    const release = record?._action !== "REMOVE" && record?.url ? record : undefined;
    const file = fileCoverage(s.id);
    const recorded = file?.date ?? release?.datePublished ?? s.lastIngested.date;
    const checked = [s.lastSweep, file?.date].filter((v): v is string => Boolean(v)).sort().at(-1);
    const tool = s.id.startsWith("signals-") ? ["/signals", "Industry data"] : tools[s.id];
    const links = s.targetGraphs.flatMap(slug => charts.has(slug)
      ? [{ href: "/predictions/" + slug, label: charts.get(slug)! }] : []);
    if (tool) links.unshift({ href: tool[0], label: tool[1] });
    return {
      id: s.id, name: s.name, publisher: s.publisher, topic: s.topicLine, cadence: s.cadence,
      url: s.url, tier: s.tier, recorded, checked, releaseUrl: release?.url,
      title: release?.title ?? file?.coverage ?? s.coverage ?? s.name,
      older: needsReview(s.cadence, recorded, undefined, now),
      due: needsReview(s.cadence, recorded, checked, now), links,
    };
  }).sort((a,b) => b.recorded.localeCompare(a.recorded) || a.name.localeCompare(b.name));
}
export type Feed = ReturnType<typeof recurringEvidence>[number];
