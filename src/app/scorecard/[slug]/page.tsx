import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  getScorecard,
  getOccupationBySlug,
  getScorecardSlugs,
} from "@/lib/assessment/scorecard";
import ScorecardView from "@/components/scorecard/ScorecardView";

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getScorecardSlugs().map((slug) => ({ slug }));
}

// Keep old scorecard links useful for known jobs with no reliable task mix.
function scorecardFor(slug: string) {
  const scorecard = getScorecard(slug);
  if (!scorecard && getOccupationBySlug(slug)) redirect(`/occupation-exposure/${slug}`);
  return scorecard;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const scorecard = scorecardFor(params.slug);

  if (!scorecard) {
    return { title: "Occupation Not Found | jobsdata.ai" };
  }

  const title = `${scorecard.title}: AI Exposure ${scorecard.score}/10 | jobsdata.ai`;
  const description = `Explore potential AI task exposure, role-specific tools, and practical next steps for ${scorecard.title}. This occupation-level score does not predict individual outcomes.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/scorecard/${params.slug}`,
    },
    openGraph: {
      title,
      description,
      type: "article",
      siteName: "jobsdata.ai",
      url: `https://jobsdata.ai/scorecard/${params.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${scorecard.title}: AI Exposure ${scorecard.score}/10`,
      description,
    },
  };
}

export default async function ScorecardPage(props: Props) {
  const params = await props.params;
  const scorecard = scorecardFor(params.slug);

  if (!scorecard) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Occupation not found
          </h1>
          <p className="text-gray-600 mb-6">
            We don&apos;t have scorecard data for this occupation yet.
          </p>
          <a
            href="/scorecard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#5C61F6] text-white font-semibold hover:opacity-90 transition-opacity"
          >
            Search occupations
          </a>
        </div>
      </div>
    );
  }

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://jobsdata.ai",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "AI Scorecard",
        item: "https://jobsdata.ai/scorecard",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: scorecard.title,
        item: `https://jobsdata.ai/scorecard/${scorecard.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <ScorecardView scorecard={scorecard} />
    </>
  );
}
