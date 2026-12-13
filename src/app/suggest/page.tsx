import { Metadata } from "next";
import Link from "next/link";
import SubmissionForm from "@/components/SubmissionForm";

export const metadata: Metadata = {
  title: "Suggest a Source",
  description:
    "Suggest a study or report about AI, hiring or pay.",
  alternates: {
    canonical: "/suggest",
  },
  openGraph: {
    title: "Suggest a Source | Early Signals of AI Impact",
    description:
      "Submit a study, article, or dataset for review.",
    type: "website",
    siteName: "Early Signals of AI Impact",
  },
};

export default function SuggestPage() {
  return (
    <div className="max-w-3xl space-y-10">
      {/* Header */}
      <section>
        <h1 className="publication-title mb-3">Suggest a source</h1>
        <p className="text-md text-[var(--muted)] leading-relaxed max-w-2xl">
          Send a link about AI and jobs. We review each suggestion before adding it.
        </p>
        <details className="mt-3 text-md text-[var(--muted)]">
          <summary className="cursor-pointer py-2 font-semibold text-[var(--accent-text)]">What makes a useful source?</summary>
          <p>Look for research from 2023 or later that explains how it measured hiring, pay or AI use. We especially welcome government data and peer-reviewed studies.</p>
          <Link href="/methodology#evidence-tiers" className="underline">How we group sources</Link>
        </details>
      </section>

      {/* Form */}
      <section>
        <SubmissionForm />
      </section>

      {/* Privacy note */}
      <section className="border-t border-card pt-6">
        <p className="text-base text-[var(--muted)] leading-relaxed max-w-2xl">
          We store your link, note and optional email. We also record your IP address to limit abuse. Please leave out confidential information.
        </p>
      </section>
    </div>
  );
}
