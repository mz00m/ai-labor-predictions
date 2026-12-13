import { pageMetadata } from "@/lib/share-pages";

export const metadata = pageMetadata("/predictions");

export default function PredictionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
