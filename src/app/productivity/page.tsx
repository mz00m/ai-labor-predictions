import { pageMetadata } from "@/lib/share-pages";
import ProductivityPage from "@/components/productivity/ProductivityPage";

export const metadata = pageMetadata("/productivity");

export default function ProductivityRoute() {
  return <ProductivityPage />;
}
