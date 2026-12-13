import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Assessment Methodology",
  description: "How JobsData estimates weekly hours, selects tools and handles your information. Includes catalog dates and limitations.",
  alternates: {
    canonical: "/assessment/methodology",
  },
  openGraph: {
    title: "Assessment Methodology",
    description:
      "What's behind the AI action plan: research foundation, tool evaluation, scoring, and limitations.",
    type: "website",
    siteName: "jobsdata.ai",
  },
};

export default function AssessmentMethodologyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
