import type { Metadata } from "next";
import CompositeModelPage from "@/components/model/CompositeModelPage";

export const metadata: Metadata = {
  alternates: { canonical: "/model" },
  title: "How could AI change jobs and pay?",
  description:
    "Choose how fast AI improves and how soon companies use it. Compare jobs and pay across 19 industries.",
  openGraph: {
    title: "How could AI change jobs and pay? | jobsdata.ai",
    description:
      "Choose how fast AI improves and how soon companies use it. Compare jobs and pay across 19 industries.",
  },
};

export default function Page() {
  return <CompositeModelPage />;
}
