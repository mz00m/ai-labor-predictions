import { profileName } from "./job-directory";
import { jobTrend } from "./job-trends";
import enriched from "@/data/enriched-occupations.json";
import { getPredictionBySlug } from "./data-loader";
import { hasActivityData } from "./occupation-activity";
import { jobPreview } from "./share-job";
import { predictionShareDetail } from "./share-prediction";
import { getWeeklyReport, latestReport, weeklyDate } from "./weekly-report";

type ShareDetail = { title: string; section: string; note?: string };

const jobSections = {
  "occupation-exposure": "AI exposure",
  scorecard: "Job scorecard",
};

// Server-side image lookup only. Never echo the requested path onto a card.
export function shareDetail(path: string): ShareDetail | undefined {
  const role = /^\/jobs\/(role\/\d{2}-\d{4})$/.exec(path)?.[1];
  if (role) {
    const trend = jobTrend(role);
    if (!trend) return;
    const { section, note } = jobPreview(role);
    return { title: trend.roles[0].title, section, note };
  }
  const match = /^\/(jobs|occupation-exposure|scorecard|predictions|weekly)\/([a-z0-9-]+)$/.exec(path);
  if (path === "/weekly" || match?.[1] === "weekly") {
    const report = match ? getWeeklyReport(match[2]) : latestReport;
    if (report) return {
      title: report.headline,
      section: "Weekly report",
      note: `Week ending ${weeklyDate(report.date)}`,
    };
    return;
  }
  if (!match) return;
  const [, group, slug] = match;
  if (group === "predictions") {
    const prediction = getPredictionBySlug(slug);
    return prediction && predictionShareDetail(prediction);
  }
  // Use the same eligibility check as getScorecard without loading its tool catalog.
  const job = enriched.occupations.find(occupation => occupation.slug === slug);
  if (!job || (group === "scorecard" && !hasActivityData(job))) return;
  if (group === "jobs") {
    const { section, note } = jobPreview(slug);
    return { title: profileName(job), section, note };
  }
  return { title: profileName(job), section: jobSections[group as keyof typeof jobSections] };
}
