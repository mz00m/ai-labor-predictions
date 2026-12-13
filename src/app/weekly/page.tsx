import type { Metadata } from "next";
import { latestReport } from "@/lib/weekly-report";
import Report from "./Report";

export const metadata: Metadata = {
  title: "AI and jobs • Weekly report",
  description: latestReport.headline + " " + latestReport.summary,
  alternates: { canonical: "/weekly" },
};

export default function WeeklyPage() {
  return <Report report={latestReport} />;
}
