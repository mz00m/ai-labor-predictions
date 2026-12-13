import { Metadata } from "next";
import JCurvePage from "@/components/j-curve/JCurvePage";

export const metadata: Metadata = {
  title: "Why can work slow down when a company adds AI? | jobsdata.ai",
  description:
    "See why output per hour can fall while workers learn a new tool.",
  alternates: {
    canonical: "/j-curve",
  },
  openGraph: {
    title: "Why can work slow down when a company adds AI? | jobsdata.ai",
    description:
      "See why output per hour can fall while workers learn a new tool.",
    type: "article",
    siteName: "Early Signals of AI Impact",
  },
  twitter: {
    card: "summary_large_image",
    title: "Why can work slow down when a company adds AI? | jobsdata.ai",
    description:
      "See why output per hour can fall while workers learn a new tool.",
  },
};

export default function JCurveRoute() {
  return <JCurvePage />;
}
