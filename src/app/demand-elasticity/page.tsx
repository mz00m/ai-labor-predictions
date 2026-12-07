import type { Metadata } from "next";
import DemandElasticityPage from "@/components/demand-elasticity/DemandElasticityPage";

const title = "When cheaper work creates more work | jobsdata.ai";
const description =
  "An interactive demand elasticity explainer: change productivity, demand, and customer prices to see when more output requires more or less labor.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description },
};

export default function Page() {
  return <DemandElasticityPage />;
}
