import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/share-pages";

export const metadata = {
  ...pageMetadata("/signals/firm-response"),
  alternates: { canonical: "/signals" },
};

export default function FirmResponsePage() {
  redirect("/signals#productivity-paths");
}
