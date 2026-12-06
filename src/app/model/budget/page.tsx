import type { Metadata } from "next";
import BudgetPlannerPage from "@/components/model/BudgetPlannerPage";

export const metadata: Metadata = {
  title: "Workforce Budget Planner | jobsdata.ai",
  description:
    "Explore which workforce policies a simple allocation rule selects under a region, AI scenario, and budget. Results are modeled, not forecasts.",
  openGraph: {
    title: "Workforce Budget Planner | jobsdata.ai",
    description:
      "Explore an illustrative allocation under a workforce budget cap.",
  },
};

export default function Page() {
  return <BudgetPlannerPage />;
}
