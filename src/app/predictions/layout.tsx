import type { Metadata } from "next";
import { CHART_COUNT } from "@/lib/constants";

const title = "AI, jobs and pay in charts";
const description = `Explore ${CHART_COUNT} research charts about employment, pay, AI use and exposure. See what researchers measured, what they forecast and where the data came from.`;
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/predictions" },
  openGraph: { title, description, type: "website", siteName: "jobsdata.ai" },
};

export default function PredictionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
