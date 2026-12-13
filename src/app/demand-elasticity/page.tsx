import type { Metadata } from "next";
import DemandElasticityPage from "@/components/demand-elasticity/DemandElasticityPage";

const title = "If it gets cheaper, will you buy more? | jobsdata.ai";
const description =
  "Try a price cut and see how much more customers might buy. Then see when the increase in demand could create more work.";

export const metadata: Metadata = {
  title,
  alternates: { canonical: "/demand-elasticity" },
  description,
  openGraph: { title, description },
};

export default function Page() {
  return <DemandElasticityPage />;
}
