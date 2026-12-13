import { pageMetadata } from "@/lib/share-pages";

export const metadata = pageMetadata("/assessment/start");

export default function AssessmentStartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
