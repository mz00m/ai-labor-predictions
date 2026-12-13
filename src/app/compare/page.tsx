import { pageMetadata } from "@/lib/share-pages";
import Link from "next/link";
import { Suspense } from "react";
import CompareClient from "./CompareClient";

export const metadata = pageMetadata("/compare");

export default function ComparePage() {
  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex items-center gap-2 text-base text-[var(--muted)]">
        <Link href="/" className="hover:text-[var(--foreground)] font-medium">
          Home
        </Link>
        <span className="opacity-30">/</span>
        <span className="text-[var(--foreground)] font-medium">Compare</span>
      </div>

      <div className="max-w-3xl">
        <h1 className="publication-title mb-3">
          Compare charts
        </h1>
        <p className="text-lg text-[var(--muted)] leading-relaxed">
          Pick up to four questions to see the answers side by side.
        </p>
      </div>

      <Suspense fallback={<p role="status">Loading charts…</p>}>
        <CompareClient />
      </Suspense>
    </div>
  );
}
