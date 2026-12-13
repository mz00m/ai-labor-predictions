import { Metadata } from "next";
import { Suspense } from "react";
import CompareClient from "./CompareClient";

export const metadata: Metadata = {
  title: "Compare Research Charts | jobsdata.ai",
  description:
    "Compare up to four charts about AI, jobs and pay.",
  openGraph: {
    title: "Compare AI Labor Research | jobsdata.ai",
    description:
      "Compare research on jobs, pay and AI use.",
    type: "website",
    siteName: "jobsdata.ai",
  },
  twitter: {
    card: "summary_large_image",
    title: "Compare AI Labor Research | jobsdata.ai",
    description:
      "Compare research on jobs, pay and AI use.",
  },
};

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-[var(--muted)]">Loading...</div>}>
      <CompareClient />
    </Suspense>
  );
}
