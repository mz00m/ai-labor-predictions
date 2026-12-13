import type { Metadata } from "next";
import PolicyAnalysisPage from "@/components/model/PolicyAnalysisPage";

export const metadata: Metadata = {
  alternates: { canonical: "/model/policy" },
  title: "Test a workforce policy",
  description:
    "Compare local jobs with and without a workforce program.",
  openGraph: {
    title: "Test a workforce policy | jobsdata.ai",
    description:
      "Compare local jobs with and without a workforce program.",
  },
};

export default function Page() {
  return <PolicyAnalysisPage />;
}
