import { historyUrl, projectUpdates } from "@/lib/project-updates";
import TransparencyCosts from "./TransparencyCosts";

export default async function AboutStats() {
  const { commitCount, updatedAt } = await projectUpdates();
  const date = new Date(updatedAt).toLocaleDateString("en-US", {
    dateStyle: "medium", timeZone: "America/New_York",
  });

  return (
    <div className="text-md text-[var(--muted)] leading-relaxed">
      <p>
        GitHub records{" "}
        <a href={historyUrl} className="font-bold text-[var(--foreground)] underline underline-offset-4 hover:text-[var(--accent-text)]">
          {commitCount.toLocaleString("en-US")} updates
        </a>{" "}
        to the site’s code and data through <time dateTime={updatedAt}>{date}</time>.
      </p>
      <TransparencyCosts />
    </div>
  );
}
