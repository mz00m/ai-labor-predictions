import { pageMetadata } from "@/lib/share-pages";
import JCurvePage from "@/components/j-curve/JCurvePage";

export const metadata = pageMetadata("/j-curve");

export default function JCurveRoute() {
  return <JCurvePage />;
}
