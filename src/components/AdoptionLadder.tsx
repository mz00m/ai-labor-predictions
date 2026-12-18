import Link from "next/link";
import rps from "@/data/rps-tracker.json";
import { getPredictionBySlug } from "@/lib/data-loader";
import { BTOS_SLUG } from "@/lib/btos-adoption";

// Compare definitions, not bar lengths. Each entry has a different population
// or a different question. Keep the expectation attached to its own cycle.
const actual = getPredictionBySlug(BTOS_SLUG)!.history.at(-1)!;
const worker = rps.series.at(-1)!;
const date = new Date(actual.date).toLocaleDateString("en-US", {month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});

export default function AdoptionLadder() {
  const findings = [
    { label: "Employers using AI", value: actual.value, detail: "U.S. nonfarm employers using AI in any business function in the two weeks ending " + date + ".", source: "Census, question 7 (Excel)", href: "https://www.census.gov/hfp/btos/downloads/National.xlsx" },
    { label: "Employers expecting to use AI", value: 29.0, detail: "In the Census release on Dec. 17, 2026, U.S. nonfarm employers looked ahead six months. These are expectations, not actual use.", source: "Census, cycle 202625, question 28 (Excel)", href: "https://www.census.gov/hfp/btos/downloads/National.xlsx" },
    { label: "Workers using generative AI", value: worker.work, detail: "Employed U.S. adults ages 18–64 who said they used generative AI for work in " + worker.quarter + ".", source: "Real-Time Population Survey", href: rps.source.work },
    { label: "Respondents reporting company use", value: 88, detail: "Respondents in McKinsey’s 2025 global survey said their organization regularly used AI in at least one function. The survey includes employers outside the U.S.", source: "McKinsey, November 2025 (PDF)", href: "https://www.mckinsey.com/~/media/mckinsey/business%20functions/quantumblack/our%20insights/the%20state%20of%20ai/november%202025/the-state-of-ai-in-2025.pdf" },
  ];
  return (
    <section className="mt-6 mb-2 text-md text-slate-700">
      <h2 className="font-serif text-heading font-bold text-[var(--heading)]">Why do adoption rates differ?</h2>
      <p className="mt-2 mb-4">Census estimates the share of employers. A worker survey gives large workplaces more influence because they employ more people. A survey of executives can cover a different mix of companies and countries.</p>
      <dl className="divide-y divide-slate-200 border-y border-slate-200">
        {findings.map(item => (
          <div key={item.label} className="grid gap-1 py-4 sm:grid-cols-[1fr_2fr] sm:gap-4">
            <dt className="font-semibold text-[var(--heading)]"><strong className="mr-2 block text-3xl tabular-nums">{item.value}%</strong>{item.label}</dt>
            <dd>{item.detail} <a className="text-base text-[var(--accent-text)] underline underline-offset-2" href={item.href}>{item.source}</a></dd>
          </div>
        ))}
      </dl>
      <Link href="/predictions/genai-work-adoption" className="inline-flex py-3 text-[var(--accent-text)] font-medium">See how workers’ answers changed →</Link>
    </section>
  );
}
