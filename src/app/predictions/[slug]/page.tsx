import { chartTitle, MEASURES } from "../chart-copy";
import { Metadata } from "next";
import { getAllPredictions, getPredictionBySlug, getLastUpdated } from "@/lib/data-loader";
import { buildPredictionStructuredData } from "@/lib/structured-data";
import PredictionDetailPage from "./PredictionDetailClient";
import WageEvidence from "./WageEvidence";
import { WAGE_SLUG, wageDescription, wageTitle } from "@/lib/wage-evidence";
import USEmploymentEvidence from "./USEmploymentEvidence";
import { US_EMPLOYMENT_SLUG, usEmploymentDescription, usEmploymentTitle } from "@/lib/us-employment-evidence";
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

  const categoryLabel =
    prediction.category === "displacement"
      ? "Job Displacement"
      : prediction.category === "wages"
        ? "Wage Impact"
        : prediction.category === "adoption"
          ? "AI Adoption"
          : prediction.category === "signals"
            ? "Corporate Signals"
            : "Workforce Exposure";

  const isEarlyCareer = prediction.slug === "early-career-employment-decline";
  const isWage = prediction.slug === WAGE_SLUG;
  const isUSEmployment = prediction.slug === US_EMPLOYMENT_SLUG;
  const pageTitle = isUSEmployment ? usEmploymentTitle : isWage ? wageTitle : chartTitle(prediction);
  const title = `${pageTitle} | Early Signals of AI Impact`;
  const description = prediction.slug === CREATIVE_SLUG ? prediction.description : isUSEmployment ? usEmploymentDescription : isEarlyCareer
    ? "Employment fell for young workers in AI-exposed jobs. See what payroll records, job ads and hiring studies tell us about AI’s role and other factors."
    : isWage ? wageDescription : (MEASURES[prediction.slug] ?? prediction.description);

  return {
    title: pageTitle,
    description,
    alternates: {
      canonical: `/predictions/${params.slug}`,
    },
    openGraph: {
      title,
      description,
      type: "article",
      siteName: "Early Signals of AI Impact",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    other: {
      "article:section": categoryLabel,
    },
  };
}

export default async function Page(props: Props) {
  const params = await props.params;
  const prediction = getPredictionBySlug(params.slug);
  const lastUpdated = getLastUpdated();

  const categoryLabel =
    prediction?.category === "displacement"
      ? "Job Displacement"
      : prediction?.category === "wages"
        ? "Wage Impact"
        : prediction?.category === "adoption"
          ? "AI Adoption"
          : prediction?.category === "signals"
            ? "Corporate Signals"
            : "Workforce Exposure";

  const pageTitle = !prediction ? "Prediction" : prediction.slug === US_EMPLOYMENT_SLUG ? usEmploymentTitle
    : prediction.slug === WAGE_SLUG ? wageTitle : chartTitle(prediction);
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
    </>
  );
}
