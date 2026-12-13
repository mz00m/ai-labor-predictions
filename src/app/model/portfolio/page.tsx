import { pageMetadata } from "@/lib/share-pages";
import PortfolioBuilderPage from "@/components/model/PortfolioBuilderPage";

export const metadata = pageMetadata("/model/portfolio");

export default function Page() {
  return <PortfolioBuilderPage />;
}
