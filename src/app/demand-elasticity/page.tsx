import { pageMetadata } from "@/lib/share-pages";
import DemandElasticityPage from "@/components/demand-elasticity/DemandElasticityPage";

export const metadata = pageMetadata("/demand-elasticity");

export default function Page() {
  return <DemandElasticityPage />;
}
