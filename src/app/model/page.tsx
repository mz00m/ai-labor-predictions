import { pageMetadata } from "@/lib/share-pages";
import CompositeModelPage from "@/components/model/CompositeModelPage";

export const metadata = pageMetadata("/model");

export default function Page() {
  return <CompositeModelPage />;
}
