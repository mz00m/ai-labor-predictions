import type { Metadata } from "next";
import PortfolioBuilderPage from "@/components/model/PortfolioBuilderPage";

export const metadata: Metadata = {
  title: "Workforce Policy Portfolio Builder | jobsdata.ai",
  description:
    "Stack example workforce policies at custom funding levels and compare the modeled regional jobs change with the no-policy scenario.",
  openGraph: {
    title: "Workforce Policy Portfolio Builder | jobsdata.ai",
    description:
      "Build an illustrative policy portfolio and compare its scenario with the no-policy baseline.",
  },
};

export default function Page() {
  return <PortfolioBuilderPage />;
}
