import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { profiles } from "@/lib/occupation-profile-data";
import OccupationSlugPage from "@/components/occupation-exposure/OccupationSlugPage";

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return Array.from(profiles.keys(), slug => ({ slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const profile = profiles.get(slug);
  if (!profile) return { title: "Occupation not found" };

  const title = `${profile.occupation.title} - AI and work | jobsdata.ai`;
  const description = profile.rating
    ? `Explore how AI might affect ${profile.occupation.title}. See an example task, the five-factor score and what U.S. surveys tell us about job losses.`
    : `Explore the available data for ${profile.occupation.title}. A five-factor score is unavailable.`;
  return {
    title, description,
    alternates: { canonical: `/occupation-exposure/${slug}` },
    openGraph: { title, description, type: "article", siteName: "jobsdata.ai" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function Page(props: Props) {
  const { slug } = await props.params;
  const profile = profiles.get(slug);
  if (!profile) notFound();

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://jobsdata.ai" },
      { "@type": "ListItem", position: 2, name: "Occupations", item: "https://jobsdata.ai/occupation-exposure" },
      { "@type": "ListItem", position: 3, name: profile.occupation.title,
        item: `https://jobsdata.ai/occupation-exposure/${slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }} />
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
        <OccupationSlugPage profile={profile} />
      </div>
    </>
  );
}
