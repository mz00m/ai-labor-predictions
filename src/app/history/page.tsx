import { pageMetadata } from "@/lib/share-pages";
import HistoryPage from "@/components/history/HistoryPage";

export const metadata = pageMetadata("/history");

export default function HistoryPageRoute() {
  return <HistoryPage />;
}
