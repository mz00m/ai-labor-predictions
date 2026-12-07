import type { Metadata } from "next";
import CompositeModelPage from "@/components/model/CompositeModelPage";

export const metadata: Metadata = {
  title: "The Composite Displacement Model | jobsdata.ai",
  description:
    "Explore conditional employment and wage scenarios across industries; adjust the model’s assumptions about adoption, capability, demand and friction. Not an employment forecast.",
  openGraph: {
    title: "The Composite Displacement Model | jobsdata.ai",
    description:
      "Adjustable five-dimension model of AI's sector-level employment impact.",
  },
};

export default function Page() {
  return <CompositeModelPage />;
}
