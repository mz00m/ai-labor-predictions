import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share-metadata";
import { latestReport, weeklyDate } from "@/lib/weekly-report";
import Report from "./Report";

export const metadata: Metadata = shareMetadata("/weekly", {
  title: "AI and jobs • Weekly report",
  description: latestReport.headline + " " + latestReport.summary,
  type: "article",
  section: "Weekly report",
  imageAlt: `${latestReport.headline} Week ending ${weeklyDate(latestReport.date)}`,
});

export default function WeeklyPage() {
  return <Report report={latestReport} />;
}
