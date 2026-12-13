import { pageMetadata } from "@/lib/share-pages";

export const metadata = pageMetadata("/signals");

export default function SignalsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
