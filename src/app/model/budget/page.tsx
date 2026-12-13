import { pageMetadata } from "@/lib/share-pages";
import BudgetPlannerPage from "@/components/model/BudgetPlannerPage";

export const metadata = pageMetadata("/model/budget");

export default function Page() {
  return <BudgetPlannerPage />;
}
