import { pageMetadata } from "@/lib/share-pages";
import FuturePage from "@/components/future/FuturePage";

export const metadata = pageMetadata("/future");

export default function FutureRoute() {
  return (
    <div>
      <FuturePage />
    </div>
  );
}
