import { Metadata } from "next";
import ProductivityPage from "@/components/productivity/ProductivityPage";

export const metadata: Metadata = {
  title: "When AI saves time, what happens to jobs? | jobsdata.ai",
  description:
    "See where AI saves time and how employers could use it.",
  alternates: {
    canonical: "/productivity",
  },
  openGraph: {
    title: "When AI saves time, what happens to jobs? | jobsdata.ai",
    description:
      "See where AI saves time and how employers could use it.",
    type: "article",
    siteName: "jobsdata.ai",
  },
  twitter: {
    card: "summary_large_image",
    title: "When AI saves time, what happens to jobs? | jobsdata.ai",
    description:
      "See where AI saves time and how employers could use it.",
  },
};

export default function ProductivityRoute() {
  return <ProductivityPage />;
}
