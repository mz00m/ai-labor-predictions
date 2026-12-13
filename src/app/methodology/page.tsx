import { pageMetadata } from "@/lib/share-pages";
import MethodologyPage from "@/components/methodology/MethodologyPage";
import { getSourceCount } from "@/lib/search-sources";

export const metadata = pageMetadata("/methodology");

export default function MethodologyRoute() {
  return <MethodologyPage sourceCount={getSourceCount()} />;
}
