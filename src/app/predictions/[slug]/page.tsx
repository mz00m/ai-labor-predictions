import { MEASURES } from "../chart-copy";
import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share-metadata";
import { predictionHeading, predictionShareDetail } from "@/lib/share-prediction";
import { getAllPredictions, getPredictionBySlug, getLastUpdated } from "@/lib/data-loader";
import { buildPredictionStructuredData } from "@/lib/structured-data";
import PredictionDetailPage from "./PredictionDetailClient";
import ReaderFeedback from "@/components/ReaderFeedback";
import WageEvidence from "./WageEvidence";
import { WAGE_SLUG, wageDescription } from "@/lib/wage-evidence";
import USEmploymentEvidence from "./USEmploymentEvidence";
import { US_EMPLOYMENT_SLUG, usEmploymentDescription } from "@/lib/us-employment-evidence";
import EarlyCareerEvidence from "./EarlyCareerEvidence";
import CreativeEvidence from "./CreativeEvidence";
import { CREATIVE_SLUG } from "@/lib/creative-evidence";

// Revalidate SSG pages hourly so deploys pick up data changes faster
export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllPredictions().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const prediction = getPredictionBySlug(params.slug);

  if (!prediction) {
    return { title: "Prediction Not Found" };
  }

  const { title, section, note } = predictionShareDetail(prediction);
  const isEarlyCareer = prediction.slug === "early-career-employment-decline";
  const isWage = prediction.slug === WAGE_SLUG;
  const isUSEmployment = prediction.slug === US_EMPLOYMENT_SLUG;
  const description = prediction.slug === CREATIVE_SLUG ? prediction.description : isUSEmployment ? usEmploymentDescription : isEarlyCareer
    ? "Employment fell for young workers in AI-exposed jobs. See what payroll records, job ads and hiring studies tell us about AI’s role and other factors."
    : isWage ? wageDescription : (MEASURES[prediction.slug] ?? prediction.description);

  return shareMetadata(`/predictions/${params.slug}`, {
    title, description, type: "article", section,
    imageAlt: [section, title, note].filter(Boolean).join(" · "),
  });
}

export default async function Page(props: Props) {
  const params = await props.params;
  const prediction = getPredictionBySlug(params.slug);
  const lastUpdated = getLastUpdated();

  const { section: categoryLabel, title: pageTitle } = prediction
    ? predictionHeading(prediction)
    : { section: "Workforce Exposure", title: "Prediction" };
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
        name: categoryLabel,
        item: `https://jobsdata.ai/predictions#${prediction?.category}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: pageTitle,
        item: `https://jobsdata.ai/predictions/${params.slug}`,
      },
    ],
  };

  // Dataset + Observation structured data for Google Knowledge Panels
  const isEarlyCareer = prediction?.slug === "early-career-employment-decline";
  const isWage = prediction?.slug === WAGE_SLUG;
  const isUSEmployment = prediction?.slug === US_EMPLOYMENT_SLUG;
  const structuredData = prediction && prediction.slug !== CREATIVE_SLUG && !isEarlyCareer && !isWage && !isUSEmployment
    ? buildPredictionStructuredData({ ...prediction, title: pageTitle, description: MEASURES[prediction.slug] ?? prediction.description }, lastUpdated)
    : [];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {structuredData.map((ld, i) => (
        <script
          key={`ld-${i}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      ))}
      {prediction?.slug === CREATIVE_SLUG ? <CreativeEvidence prediction={prediction} /> : prediction && isUSEmployment ? <USEmploymentEvidence prediction={prediction} /> : prediction && isEarlyCareer ? <EarlyCareerEvidence prediction={prediction} /> : prediction && isWage ? <WageEvidence prediction={prediction} /> : <PredictionDetailPage />}
      {prediction && <ReaderFeedback key={prediction.slug} surface="charts" />}
    </>
  );
}
