import type { Prediction } from "@/lib/types";

// Keep the question on the card, detail page and shared link the same.
// The study titles in the source archive stay as published.
const titles: Record<string, string> = {
  "early-career-employment-decline": "Where are young workers losing ground?",
  "customer-service-automation": "How many support cases does AI handle?",
  "tech-sector-displacement": "Will there be fewer software jobs?",
  "white-collar-professional-displacement": "Which office jobs could AI change?",
  "healthcare-admin-displacement": "How could AI change medical records jobs?",
  "education-sector-displacement": "Which school jobs could change?",
  "financial-services-displacement": "Will finance firms need fewer staff?",
  "robots-physical-automation-displacement": "What work can robots take over?",
  "high-skill-wage-premium": "Do jobs that require AI skills pay more?",
  "freelancer-rate-impact": "Are freelancers earning less?",
  "entry-level-wage-impact": "Is starting pay falling?",
  "workforce-ai-exposure": "How many jobs could AI change?",
  "workforce-ai-use": "How common is AI at work?",
  "ai-adoption-rate": "How many U.S. businesses use AI?",
  "genai-work-adoption": "How many workers use generative AI?",
  "ai-business-formation": "Where are more people starting businesses?",
  "earnings-call-ai-mentions": "How often do big companies mention AI?",
};

export function chartTitle({ slug, title }: Pick<Prediction, "slug" | "title">) {
  return titles[slug] ?? title;
}

export const MEASURES: Record<string, string> = {
  "tech-sector-displacement": "A forecast for software and web developers, programmers and testers through 2030.",
  "customer-service-automation": "Share of cases that support teams say AI handles.",
  "white-collar-professional-displacement": "The studies compare different groups of workers. A drop in hiring can leave staffing unchanged if fewer people quit.",
  "healthcare-admin-displacement": "U.S. forecasts point to more jobs coding records and fewer jobs transcribing notes. They include all causes of employment change.",
  "education-sector-displacement": "The forecasts cover different groups of school staff and different years.",
  "financial-services-displacement": "Expected job cuts at finance firms and projected declines in financial specialist jobs.",
  "high-skill-wage-premium": "Pay gaps between jobs with and without AI skills. Some studies use job ads, others use earnings.",
  "freelancer-rate-impact": "One study tracks monthly earnings. Another tracks pay per contract.",
  "entry-level-wage-impact": "How far starting pay or early earnings fell behind a comparison group.",
  "workforce-ai-exposure": "A worker, a task and a dollar of pay count differently. The studies below ask what AI could do. They cannot tell us how many jobs will disappear.",
  "workforce-ai-use": "A survey asks workers directly. Chat records show which tasks people bring to AI, even if only a few workers use it.",
  "ai-adoption-rate": "Share of U.S. employers outside farming that used AI in the past two weeks.",
  "genai-work-adoption": "U.S. adults ages 18–64. Only people with jobs answered the work question.",
  "ai-business-formation": "Two studies found faster growth in startups in industries where AI could help with more tasks.",
  "earnings-call-ai-mentions": "Share of S&P 500 earnings calls where someone mentioned AI.",
  "robots-physical-automation-displacement": "A robot can take over one task while a person still does the rest of the job.",
};
