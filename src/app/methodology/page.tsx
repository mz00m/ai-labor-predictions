import { Metadata } from "next";
import MethodologyPage from "@/components/methodology/MethodologyPage";
import { getSourceCount } from "@/lib/search-sources";

const description = "How JobsData chooses studies, compares results and calculates job scores.";

export const metadata: Metadata = {
  title: "How to read the numbers",
  description,
  alternates: {
    canonical: "/methodology",
  },
  openGraph: {
    title: "How to read the numbers",
    description,
    type: "article",
    siteName: "Early Signals of AI Impact",
  },
  twitter: {
    card: "summary_large_image",
    title: "How to read the numbers",
    description,
  },
};

export default function MethodologyRoute() {
  return <MethodologyPage sourceCount={getSourceCount()} />;
}
