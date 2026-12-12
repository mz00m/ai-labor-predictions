import { hasActivityMismatch } from "@/lib/occupation-activity";
import type { Metadata } from "next";
import enrichedData from "@/data/enriched-occupations.json";
import { scoreKarpathyOccupations } from "@/lib/karpathy-scoring";
import OccupationSlugPage from "@/components/occupation-exposure/OccupationSlugPage";

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string }>;
}

// Build all scored occupations at module level (server only, not shipped to client)
const rawForScoring = enrichedData.occupations.map((o) => ({
  title: o.title,
  slug: o.slug,
  category: o.category,
  pay: o.pay,
  jobs: o.jobs,
  outlook: null,
  outlook_desc: "",
  education: o.education,
  exposure: o.exposure,
  exposure_rationale: o.exposure_rationale,
  url: o.blsUrl,
}));

const allScored = scoreKarpathyOccupations(rawForScoring);
const scoredBySlug = new Map(allScored.map((s) => [s.raw.slug, s]));
const enrichedBySlug = new Map(
  enrichedData.occupations.map((o) => [o.slug, o])
);

export function generateStaticParams() {
  return enrichedData.occupations.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const occ = enrichedBySlug.get(params.slug);

  if (!occ) {
    return { title: "Occupation Not Found" };
  }

  const scored = scoredBySlug.has(occ.slug);
  const title = `${occ.title} - AI Exposure${scored ? " and Modeled Pressure" : ""} | jobsdata.ai`;
  const description = scored
    ? `Explore how AI might affect ${occ.title}. The five-factor index cannot predict whether someone will lose their job.`
    : `Explore the available data for ${occ.title}. A five-factor score is unavailable.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/occupation-exposure/${params.slug}`,
    },
    openGraph: {
      title,
      description,
      type: "article",
      siteName: "jobsdata.ai",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function Page(props: Props) {
  const params = await props.params;
  const scored = scoredBySlug.get(params.slug);
  const enriched = enrichedBySlug.get(params.slug);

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
        name: "Beyond Exposure",
        item: "https://jobsdata.ai/occupation-exposure",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: enriched?.title ?? "Occupation",
        item: `https://jobsdata.ai/occupation-exposure/${params.slug}`,
      },
    ],
  };

  // The index uses group-level inputs independently of the activity chart.
  const showActivities = enriched && !hasActivityMismatch(enriched.slug, enriched.onetCode)
    && enriched.tasks.some(task => task.importance > 0);
  const clientData = scored && enriched
    ? {
        scores: scored.scores,
        dimensionality: scored.dimensionality,
        socGroupId: scored.socGroupId,
        enriched: {
          slug: enriched.slug,
          title: enriched.title,
          onetCode: showActivities ? enriched.onetCode : null,
          onetTitle: showActivities ? enriched.onetTitle : null,
          category: enriched.category,
          pay: enriched.pay,
          jobs: enriched.jobs,
          education: enriched.education,
          exposure: enriched.exposure,
          exposure_rationale: enriched.exposure_rationale,
          blsUrl: enriched.blsUrl,
          taskComposition: showActivities ? enriched.taskComposition : {},
          tasks: showActivities ? enriched.tasks : [],
        },
      }
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <div
        className="text-white min-h-screen py-8 sm:py-12 px-6 sm:px-10"
        style={{
          background: "#0a0a0f",
          marginLeft: "calc(-50vw + 50%)",
          marginRight: "calc(-50vw + 50%)",
          marginTop: "-4rem",
          marginBottom: "-4rem",
          paddingLeft: "max(1.5rem, calc(50vw - 36rem))",
          paddingRight: "max(1.5rem, calc(50vw - 36rem))",
        }}
      >
        {enriched && !scored ? (
          <article className="max-w-2xl mx-auto space-y-4">
            <h1 className="publication-title !text-white">{enriched.title}</h1>
            <p>We don’t have enough data to show a five-factor score for this occupation.</p>
            <a className="underline" href={enriched.blsUrl}>Read the Bureau of Labor Statistics profile</a>
          </article>
        ) : <OccupationSlugPage data={clientData} />}
      </div>
    </>
  );
}
