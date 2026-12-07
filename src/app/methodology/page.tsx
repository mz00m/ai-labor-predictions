import { Metadata } from "next";
import MethodologyPage from "@/components/methodology/MethodologyPage";
import { getSourceCount } from "@/lib/search-sources";

const description = "How JobsData distinguishes AI exposure, adoption, and observed jobs and pay, reads forecasts, tracks recurring data, and calculates occupation scores and older chart estimates.";

export const metadata: Metadata = {
  title: "Methodology | How jobsdata.ai Works",
  description,
  alternates: {
    canonical: "/methodology",
  },
  openGraph: {
    title: "Methodology | How jobsdata.ai Works",
    description,
    type: "article",
    siteName: "Early Signals of AI Impact",
  },
  twitter: {
    card: "summary_large_image",
    title: "Methodology | How jobsdata.ai Works",
    description,
  },
};

export default function MethodologyRoute() {
  return <MethodologyPage sourceCount={getSourceCount()} />;
}
