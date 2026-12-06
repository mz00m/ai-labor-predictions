import { Metadata } from "next";
import { Suspense } from "react";
import CompareClient from "./CompareClient";

export const metadata: Metadata = {
  title: "Compare Research Charts | jobsdata.ai",
  description:
    "Compare up to four AI and labor research charts, with observations, scenarios, and projections clearly distinguished.",
  openGraph: {
    title: "Compare AI Labor Research | jobsdata.ai",
    description:
      "Side-by-side comparison of AI employment, wage, and adoption research.",
    type: "website",
    siteName: "jobsdata.ai",
  },
  twitter: {
    card: "summary_large_image",
    title: "Compare AI Labor Research | jobsdata.ai",
    description:
      "Side-by-side comparison of AI employment, wage, and adoption research.",
  },
};

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-[var(--muted)]">Loading...</div>}>
      <CompareClient />
    </Suspense>
  );
}
