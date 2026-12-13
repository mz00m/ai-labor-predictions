import { costThrough, projectCosts, totalCents } from "@/lib/project-costs";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function TransparencyCosts() {
  const through = new Date(costThrough).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });

  return (
    <details className="mt-2">
      <summary className="cursor-pointer py-2 font-medium">
        Estimated costs through <time dateTime={costThrough}>{through}</time>{" "}
        <strong className="text-[var(--foreground)] whitespace-nowrap">{dollars.format(totalCents / 100)}</strong>
      </summary>
      <dl className="mb-3 border-b border-card">
        {projectCosts.map(({ name, cents, estimated }) => (
          <div key={name} className="flex items-baseline justify-between gap-4 border-t border-card py-2">
            <dt>{name}{estimated && " (estimate)"}</dt>
            <dd className="font-semibold tabular-nums text-[var(--foreground)]">{dollars.format(cents / 100)}</dd>
          </div>
        ))}
      </dl>
      <p>
        Matt used Claude for other projects, so JobsData counts half the cost of Claude
        subscriptions, Anthropic credits and extra usage. Hosting is counted in full.
        ChatGPT Plus includes one month at the{" "}
        <a href="https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus" className="underline underline-offset-4">published price</a>.
      </p>
    </details>
  );
}
