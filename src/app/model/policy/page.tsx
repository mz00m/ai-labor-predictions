import { pageMetadata } from "@/lib/share-pages";
import PolicyAnalysisPage from "@/components/model/PolicyAnalysisPage";

export const metadata = pageMetadata("/model/policy");

export default function Page() {
  return <PolicyAnalysisPage />;
}
