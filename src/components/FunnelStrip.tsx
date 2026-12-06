import Link from "next/link";

const evidence = [
  {
    label: "Potential exposure",
    result: "About 40% of jobs globally",
    text: "The IMF estimates which jobs AI could affect. Exposure can mean help with the work, not just replacement.",
    source: "IMF, 2024",
    url: "https://www.imf.org/en/Blogs/Articles/2024/01/14/ai-will-transform-the-global-economy-lets-make-sure-it-benefits-humanity.",
  },
  {
    label: "AI use at work",
    result: "24.7% of surveyed workers",
    text: "Reported using generative AI at work in the prior month, in the 2025 U.S. household survey. Individual use is not firm-wide deployment.",
    source: "Chicago Fed, November 2026, Table 1",
    url: "https://www.chicagofed.org/-/media/publications/working-papers/2026/wp2026-22.pdf?sc_lang=en#page=18",
  },
  {
    label: "Productivity on a task",
    result: "15% more issues resolved per hour",
    text: "Customer support agents with access to AI assistance, on average, in a study of one company. Not a measure of economy-wide output.",
    source: "Brynjolfsson, Li & Raymond, 2025",
    url: "https://doi.org/10.1093/qje/qjae044",
  },
  {
    label: "Early-career employment",
    result: "19% relative shortfall",
    text: "Employment for ages 22–25 in the most AI-exposed jobs fell behind a less-exposed benchmark through June 2026. Not 19% of jobs lost.",
    source: "Stanford / ADP, August 2026 study",
    url: "https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/",
  },
  {
    label: "Economy-wide outcomes",
    result: "No clear national signal",
    text: "Yale's U.S. tracker saw no clear AI-related labor-market disruption through October 2026. That does not mean no workers were affected.",
    source: "The Budget Lab at Yale, December 2026 update",
    url: "https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/",
  },
  {
    label: "Future scenarios",
    result: "What might happen, not what did",
    text: "Assumptions about AI capability and adoption change projected outcomes. Gross displacement counts jobs displaced; net employment also counts jobs created.",
    source: "Anthropic Institute scenario explorer",
    url: "https://www.anthropic.com/institute/econ-scenarios",
  },
];

// Put the two employment measures closest to the visitor’s opening question.
const readingOrder = [evidence[4], evidence[3], evidence[2], evidence[1], evidence[0], evidence[5]];

export default function FunnelStrip() {
  const link = "font-semibold text-[var(--accent)] underline underline-offset-4";
  return (
    <section id="evidence-funnel" aria-labelledby="evidence-guide">
      <h2 id="evidence-guide" className="font-serif text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-heading-lg">
        What does the evidence actually measure?
      </h2>
      <p className="mt-2 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
        Start with national employment and early-career outcomes. Use the other cards to see how differently researchers measure use, task performance, exposure and forecasts.
      </p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {readingOrder.map((item) => (
          <li key={item.label} className="flex flex-col gap-2 rounded-xl border border-card p-4 sm:p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{item.label}</p>
            <h3 className="text-lg font-bold leading-snug">{item.result}</h3>
            <p className="flex-1 text-sm leading-relaxed text-[var(--muted)]">{item.text}</p>
            <a href={item.url} className={`text-sm ${link}`}>{item.source}</a>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <Link href="/predictions/early-career-employment-decline" className={link}>Compare the early-career studies &rarr;</Link>
        <Link href="/task-visualizer" className={link}>Explore tasks in your occupation &rarr;</Link>
        <Link href="/j-curve" className={link}>Why productivity gains can take time &rarr;</Link>
      </div>
    </section>
  );
}
