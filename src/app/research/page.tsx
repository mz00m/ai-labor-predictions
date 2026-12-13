import { Metadata } from "next";
import { SOURCE_COUNT_DISPLAY } from "@/lib/constants";
import ResearchPage from "@/components/research/ResearchPage";

export const metadata: Metadata = {
  title: "All Sources | jobsdata.ai Research Library",
  description:
    `Search ${SOURCE_COUNT_DISPLAY} sources on AI and jobs by topic, place or publication date.`,
  alternates: {
    canonical: "/research",
  },
  openGraph: {
    title: "All Sources | jobsdata.ai Research Library",
    description:
      `Search ${SOURCE_COUNT_DISPLAY} sources on AI and jobs by topic, place or publication date.`,
    type: "website",
    siteName: "jobsdata.ai",
  },
};

export default function ResearchRoute() {
  return <ResearchPage />;
}
