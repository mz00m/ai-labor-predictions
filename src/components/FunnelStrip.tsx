import Link from "next/link";

const evidence = [
  {
    label: "What AI could change",
    result: "About 40% of jobs worldwide",
    text: "AI could help write a report or take over a routine task.",
    source: "IMF, 2024",
    url: "https://www.imf.org/en/Blogs/Articles/2024/01/14/ai-will-transform-the-global-economy-lets-make-sure-it-benefits-humanity",
  },
  {
    label: "Who uses AI",
    result: "About 1 in 4 U.S. workers",
    text: "In a 2025 survey, 24.7% said they’d used generative AI at work in the past month.",
    source: "Chicago Fed, November 2026, Table 1",
    url: "https://www.chicagofed.org/-/media/publications/working-papers/2026/wp2026-22.pdf?sc_lang=en#page=18",
  },
  {
    label: "Customer service",
    result: "15% more problems solved per hour",
    text: "At one company, new agents benefited most from AI help.",
    source: "Brynjolfsson, Li & Raymond, 2025",
    url: "https://doi.org/10.1093/qje/qjae044",
  },
  {
    label: "Young workers",
    result: "Fewer young workers in jobs AI could change most",
    text: "From November 2022 to June 2026, employment for ages 22–25 fell about 11% in those jobs and rose about 10% in others. The gap can’t tell us how much AI caused.",
    source: "Stanford / ADP, August 2026 study",
    url: "https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/",
  },
  {
    label: "U.S. employment",
    result: "Is AI changing the mix of U.S. jobs?",
    text: "Through November 2026, Yale’s analysis of the U.S. household survey found no clear national employment shift tied to AI.",
    source: "The Budget Lab at Yale, December 17, 2026 update",
    url: "https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/",
  },
  {
    label: "Forecasts",
    result: "What happens to the time AI saves?",
    text: "A company could cut hours or serve more customers.",
    source: "Anthropic Institute scenario explorer",
    url: "https://www.anthropic.com/institute/econ-scenarios",
  },
];

// Put the two employment measures closest to the visitor’s opening question.
const readingOrder = [evidence[4], evidence[3], evidence[2], evidence[1], evidence[0], evidence[5]];

export default function FunnelStrip() {
  const link = "font-semibold text-[var(--accent-text)] underline underline-offset-4";
  return (
    <section id="evidence-funnel" aria-labelledby="evidence-guide">
      <h2 id="evidence-guide" className="font-serif text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-heading-lg">
        What the studies found
      </h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {readingOrder.map((item) => (
          <li key={item.label} className="flex flex-col gap-2 rounded-xl border border-card p-4 sm:p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{item.label}</p>
            <h3 className="text-lg font-bold leading-snug">{item.result}</h3>
            <p className="flex-1 text-md leading-relaxed text-[var(--muted)]">{item.text}</p>
            <a href={item.url} className={`text-md ${link}`}>{item.source}</a>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-md">
        <Link href="/predictions/early-career-employment-decline" className={link}>Young workers &rarr;</Link>
        <Link href="/task-visualizer" className={link}>See your tasks &rarr;</Link>
        <Link href="/j-curve" className={link}>Why gains take time &rarr;</Link>
      </div>
    </section>
  );
}
