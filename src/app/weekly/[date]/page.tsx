import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { shareMetadata } from "@/lib/share-metadata";
import { getWeeklyReport, latestReport, weeklyDate, weeklyReports } from "@/lib/weekly-report";
import Report from "../Report";

interface Props {
  params: Promise<{ date: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return weeklyReports.map(({ date }) => ({ date }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const report = getWeeklyReport((await params).date);
  if (!report) notFound();
  return {
    ...shareMetadata(`/weekly/${report.date}`, {
      title: "AI and jobs • Week ending " + weeklyDate(report.date),
      description: report.headline + " " + report.summary,
      type: "article",
      section: "Weekly report",
      imageAlt: `${report.headline} Week ending ${weeklyDate(report.date)}`,
    }),
    alternates: { canonical: report.date === latestReport.date ? "/weekly" : "/weekly/" + report.date },
  };
}

export default async function WeeklyEdition({ params }: Props) {
  const report = getWeeklyReport((await params).date);
  if (!report) notFound();
  return <Report report={report} />;
}
