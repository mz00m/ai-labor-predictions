import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SearchCombobox from "@/components/SearchCombobox";
import { JobFocus, JobSummary } from "@/components/jobs/JobFocus";
import JobTrends from "@/components/jobs/JobTrends";
import { roleGuides } from "@/lib/job-evidence";
import { additionalCodes, jobTrend } from "@/lib/job-trends";
import { jobPreview } from "@/lib/share-job";
import { shareMetadata } from "@/lib/share-metadata";
import styles from "../../guide.module.css";

type Props = { params: Promise<{ code: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return additionalCodes.map(code => ({ code }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = "role/" + (await params).code;
  const row = jobTrend(slug)?.roles[0];
  if (!row) return {};
  const { section, description, note } = jobPreview(slug);
  return shareMetadata("/jobs/" + slug, {
    title: row.title, section, description, type: "article",
    imageAlt: [section, row.title, note].filter(Boolean).join(" · "),
  });
}

export default async function Page({ params }: Props) {
  const slug = "role/" + (await params).code;
  const trend = jobTrend(slug);
  if (!trend) notFound();
  return <article className={styles.guide}>
    <div className={styles.crumb}>
      <Link href="/jobs">← All occupations</Link>
      <SearchCombobox jobsOnly compact />
    </div>
    <JobFocus key={slug} trend={trend}>
      <JobSummary standalone title={trend.roles[0].title} guides={roleGuides(trend)} />
      <JobTrends slug={slug} />
    </JobFocus>
    <nav className={styles.jump} aria-label="Explore other jobs">
      <Link href="/jobs#occupations">All occupations</Link>
      <Link href="/jobs#growing">Growing jobs</Link>
    </nav>
  </article>;
}
