import { Metadata } from "next";
import ProductivityPage from "@/components/productivity/ProductivityPage";

export const metadata: Metadata = {
  title: "AI & Productivity | What the Research Says",
  description:
    "A comprehensive explainer connecting AI productivity research, economist forecasts, and what it all means for jobs. 18+ studies, 12 economist predictions, three pathways from productivity to labor markets.",
  alternates: {
    canonical: "/productivity",
  },
  openGraph: {
    title: "AI & Productivity | What the Research Says",
    description:
      "What AI changes in workplace studies, what BLS productivity data measure, and why neither establishes AI's effect on U.S. jobs.",
    type: "article",
    siteName: "jobsdata.ai",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI & Productivity | What the Research Says",
    description:
      "What AI changes in workplace studies, and what national productivity data can and cannot tell us.",
  },
};

export default function ProductivityRoute() {
  return <ProductivityPage />;
}
