import type { Metadata } from "next";

export const cardSize = { width: 1200, height: 630 };

type ShareInfo = {
  title: string;
  description: string;
  type?: "website" | "article";
  section?: string;
  imageAlt?: string;
  publishedTime?: string;
};

// Next replaces both nested objects on a page override. Set them together so a
// job or chart link can never advertise the homepage title or lose its image.
export function shareMetadata(path: string, info: ShareInfo): Metadata {
  const { title, description, type = "website", section, publishedTime } = info;
  const image = {
    url: path === "/" ? "/share/home" : "/share" + path,
    ...cardSize,
    type: "image/png",
    alt: info.imageAlt || [section, title].filter(Boolean).join(" · "),
  };
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: {
      title, description, url: path, siteName: "jobsdata.ai", locale: "en_US",
      images: [image],
      ...(type === "article" ? { type, section, publishedTime } : { type }),
    },
    twitter: {
      title, description, card: "summary_large_image", images: [image],
      site: "@mattzieger", creator: "@mattzieger",
    },
  };
}
