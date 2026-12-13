import { pageMetadata } from "@/lib/share-pages";

export const metadata = pageMetadata("/assessment/methodology");

export default function AssessmentMethodologyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
