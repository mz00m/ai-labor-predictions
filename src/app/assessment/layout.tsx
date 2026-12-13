import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Action Plan",
  description:
    "Explore where AI might help with your work. A personalized, task-by-task action plan for individual workers and small business teams.",
  openGraph: {
    title: "AI Action Plan | jobsdata.ai",
    description:
      "Get your time back with a clear AI plan. Personalized recommendations based on your actual tasks and workflows.",
  },
};

export default function AssessmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="assessment-wrapper min-h-screen bg-white text-gray-900">
      <nav aria-label="Action Plan navigation" className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 px-4 sm:px-10">
          <Link href="/assessment" className="mr-auto inline-flex min-h-11 items-center font-semibold text-[var(--heading)] hover:underline">
            AI Action Plan
          </Link>
          <div className="flex flex-wrap items-center gap-x-4 text-sm">
            <Link href="/assessment/methodology" className="inline-flex min-h-11 items-center text-gray-600 hover:underline">
              Methodology
            </Link>
            <Link href="/assessment/dashboard" className="inline-flex min-h-11 items-center text-gray-600 hover:underline">
              My Plans
            </Link>
            <Link href="/assessment/start" className="inline-flex min-h-11 items-center font-semibold text-[var(--accent-text)] hover:underline">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Page content */}
      <main id="main-content" tabIndex={-1} className="!max-w-none !p-0">{children}</main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-20">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-8 flex flex-wrap justify-between items-center gap-4">
          <p className="text-sm text-gray-600">
            Built on jobsdata.ai research &middot; {new Date().getFullYear()}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
            <Link href="/about" className="hover:text-gray-600 transition-colors">
              About
            </Link>
            <Link href="/methodology" className="hover:text-gray-600 transition-colors">
              Methodology
            </Link>
            <Link href="/assessment/methodology#privacy" className="underline underline-offset-2">
              We discard files but may save summaries. See what we keep.
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
