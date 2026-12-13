import type { Metadata } from "next";
import PortfolioBuilderPage from "@/components/model/PortfolioBuilderPage";

export const metadata: Metadata = {
  title: "Workforce Policy Portfolio Builder | jobsdata.ai",
  description:
    "Choose how much to spend on each program. Compare local jobs with and without that funding.",
  openGraph: {
    title: "Workforce Policy Portfolio Builder | jobsdata.ai",
    description:
      "Choose how much to spend on each program. Compare local jobs with and without that funding.",
  },
};

export default function Page() {
  return <PortfolioBuilderPage />;
}
