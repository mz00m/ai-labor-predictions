import type { Metadata } from "next";
import BudgetPlannerPage from "@/components/model/BudgetPlannerPage";

export const metadata: Metadata = {
  alternates: { canonical: "/model/budget" },
  title: "Workforce Budget Planner",
  description:
    "Set a budget to see one way to fund local job programs.",
  openGraph: {
    title: "Workforce Budget Planner | jobsdata.ai",
    description:
      "Set a budget to see one way to fund local job programs.",
  },
};

export default function Page() {
  return <BudgetPlannerPage />;
}
