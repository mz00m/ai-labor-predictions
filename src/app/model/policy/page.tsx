import type { Metadata } from "next";
import PolicyAnalysisPage from "@/components/model/PolicyAnalysisPage";

export const metadata: Metadata = {
  title: "Workforce Policy Diagnostic | jobsdata.ai",
  description:
    "Compare a workforce program against a no-policy scenario. Check assumptions, regional input coverage, and sensitivity. Results are not causal estimates.",
  openGraph: {
    title: "Workforce Policy Diagnostic | jobsdata.ai",
    description:
      "Compare conditional scenarios for a workforce policy.",
  },
};

export default function Page() {
  return <PolicyAnalysisPage />;
}
