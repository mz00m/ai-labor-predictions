import { Metadata } from "next";
import HistoryPage from "@/components/history/HistoryPage";

export const metadata: Metadata = {
  title: "How did earlier inventions change jobs? | jobsdata.ai",
  description:
    "Compare how steam power, electricity and computers changed work with what AI could do next.",
  alternates: {
    canonical: "/history",
  },
  openGraph: {
    title: "How did earlier inventions change jobs? | jobsdata.ai",
    description:
      "Compare how steam power, electricity and computers changed work with what AI could do next.",
    type: "article",
    siteName: "Early Signals of AI Impact",
  },
  twitter: {
    card: "summary_large_image",
    title: "How did earlier inventions change jobs? | jobsdata.ai",
    description:
      "Compare how steam power, electricity and computers changed work with what AI could do next.",
  },
};

export default function HistoryPageRoute() {
  return <HistoryPage />;
}
