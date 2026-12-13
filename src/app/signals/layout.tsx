import { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI tool downloads and U.S. jobs | jobsdata.ai",
  description:
    "Compare software downloads with monthly U.S. employment by industry.",
  alternates: {
    canonical: "/signals",
  },
  openGraph: {
    title: "AI tool downloads and U.S. jobs | jobsdata.ai",
    description:
      "Compare software downloads with monthly U.S. employment by industry.",
    type: "website",
    siteName: "Early Signals of AI Impact",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI tool downloads and U.S. jobs | jobsdata.ai",
    description:
      "Compare software downloads with monthly U.S. employment by industry.",
  },
};

export default function SignalsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
