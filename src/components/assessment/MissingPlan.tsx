import Link from "next/link";

export default function MissingPlan() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-12 sm:py-20">
      <h1 className="publication-title">Which AI plan are you looking for?</h1>
      <p className="publication-deck mt-4">
        This link is missing the plan number. Open My Plans to find a saved plan, or start a new one.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href="/assessment/dashboard"
          className="rounded-lg bg-[var(--accent)] px-5 py-3 font-semibold text-white">
          Open My Plans
        </Link>
        <Link href="/assessment/start" className="py-3 font-semibold text-accent-text underline underline-offset-4">
          Start a new plan
        </Link>
      </div>
    </section>
  );
}
