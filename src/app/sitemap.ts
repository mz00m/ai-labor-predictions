import { additionalCodes } from "@/lib/job-trends";
import { weeklyReports } from "@/lib/weekly-report";
import { MetadataRoute } from "next";
import { getAllPredictions } from "@/lib/data-loader";
import enrichedData from "@/data/enriched-occupations.json";
import { hasActivityData } from "@/lib/occupation-activity";

export default function sitemap(): MetadataRoute.Sitemap {
  const predictions = getAllPredictions();

  const predictionRoutes = predictions.map((p) => ({
    url: `https://jobsdata.ai/predictions/${p.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const occupationRoutes = enrichedData.occupations.map((o) => ({
    url: `https://jobsdata.ai/occupation-exposure/${o.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const staticRoutes: MetadataRoute.Sitemap = ([
    { path: "/reality-check", changeFrequency: "weekly", priority: 0.95 },
    { path: "/growth", changeFrequency: "monthly", priority: 0.95 },
    { path: "/jobs", changeFrequency: "weekly", priority: 0.95 },
    { path: "/prediction", changeFrequency: "monthly", priority: 0.7 },
    { path: "/weekly", changeFrequency: "weekly", priority: 0.9 },
    { path: "/companies", changeFrequency: "weekly", priority: 0.8 },
    { path: "/track-record", changeFrequency: "monthly", priority: 0.8 },
    { path: "/predictions/labor-market-watch", changeFrequency: "monthly", priority: 0.8 },
    { path: "/predictions", changeFrequency: "daily", priority: 0.9 },
    { path: "/map", changeFrequency: "weekly", priority: 0.8 },
    { path: "/compare", changeFrequency: "weekly", priority: 0.7 },
    { path: "/task-visualizer", changeFrequency: "weekly", priority: 0.8 },
    { path: "/task-visualizer/economy", changeFrequency: "weekly", priority: 0.7 },
    { path: "/productivity", changeFrequency: "monthly", priority: 0.7 },
    { path: "/demand-elasticity", changeFrequency: "monthly", priority: 0.6 },
    { path: "/research", changeFrequency: "weekly", priority: 0.9 },
    { path: "/data-sources", changeFrequency: "weekly", priority: 0.7 },
    { path: "/work-in-2046", changeFrequency: "monthly", priority: 0.8 },
    { path: "/future", changeFrequency: "monthly", priority: 0.6 },
    { path: "/model", changeFrequency: "monthly", priority: 0.6 },
    { path: "/model/policy", changeFrequency: "monthly", priority: 0.5 },
    { path: "/model/budget", changeFrequency: "monthly", priority: 0.5 },
    { path: "/model/portfolio", changeFrequency: "monthly", priority: 0.5 },
    { path: "/methodology", changeFrequency: "monthly", priority: 0.6 },
    { path: "/suggest", changeFrequency: "monthly", priority: 0.4 },
    { path: "/learn/reading-list", changeFrequency: "weekly", priority: 0.7 },
    { path: "/assessment", changeFrequency: "monthly", priority: 0.8 },
    { path: "/assessment/start", changeFrequency: "monthly", priority: 0.6 },
    { path: "/assessment/methodology", changeFrequency: "monthly", priority: 0.5 },
  ] as const).map(({ path, changeFrequency, priority }) => ({
    url: `https://jobsdata.ai${path}`,
    changeFrequency,
    priority,
  }));

  return [
    {
      url: "https://jobsdata.ai",
      changeFrequency: "daily",
      priority: 1,
    },
    ...staticRoutes,
    {
      url: "https://jobsdata.ai/signals",
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...weeklyReports.slice(1).map(report => ({
      url: "https://jobsdata.ai/weekly/" + report.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    {
      url: "https://jobsdata.ai/j-curve",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: "https://jobsdata.ai/history",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: "https://jobsdata.ai/about",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...predictionRoutes,
    {
      url: "https://jobsdata.ai/scorecard",
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...enrichedData.occupations.filter(hasActivityData).map((o) => ({
      url: `https://jobsdata.ai/scorecard/${o.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: "https://jobsdata.ai/occupation-exposure",
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...enrichedData.occupations.map(o => ({
      url: `https://jobsdata.ai/jobs/${o.slug}`,
      changeFrequency:"monthly" as const,
      priority:0.85,
    })),
    ...additionalCodes.map(code => ({
      url: 'https://jobsdata.ai/jobs/role/' + code,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...occupationRoutes,
  ];
}
