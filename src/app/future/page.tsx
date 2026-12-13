import { Metadata } from "next";
import FuturePage from "@/components/future/FuturePage";

export const metadata: Metadata = {
  title: "Could AI give us a shorter workweek?",
  description:
    "What if AI saved a day of work each week? See who could get that time back and how beginners might find their first jobs.",
  alternates: {
    canonical: "/future",
  },
  openGraph: {
    title: "Could AI give us a shorter workweek?",
    description:
      "What if AI saved a day of work each week? See who could get that time back and how beginners might find their first jobs.",
    type: "article",
    siteName: "Early Signals of AI Impact",
  },
  twitter: {
    card: "summary_large_image",
    title: "Could AI give us a shorter workweek?",
    description:
      "What if AI saved a day of work each week? See who could get that time back and how beginners might find their first jobs.",
  },
};

export default function FutureRoute() {
  return (
    <div>
      <FuturePage />
    </div>
  );
}
