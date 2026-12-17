import { costThrough, totalCents } from "@/lib/project-costs";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function TransparencyCosts() {
  const through = new Date(costThrough).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });

  return (
    <p className="mt-2 py-2 font-medium">
      Estimated costs through <time dateTime={costThrough}>{through}</time>{" "}
      <strong className="text-[var(--foreground)] whitespace-nowrap">{dollars.format(totalCents / 100)}</strong>
    </p>
  );
}
