import Link from "next/link";

const evidence = [
  {
    label: "What AI could change",
    result: "About 40% of jobs worldwide",
    text: "The IMF estimates AI could affect these jobs. For some workers that could mean help with a task, such as writing a report.",
    source: "IMF, 2024",
    url: "https://www.imf.org/en/Blogs/Articles/2024/01/14/ai-will-transform-the-global-economy-lets-make-sure-it-benefits-humanity.",
  },
  {
    label: "Who uses AI",
    result: "About 1 in 4 U.S. workers",
    text: "In a 2025 household survey, 24.7% of workers said they’d used generative AI at work in the past month.",
    source: "Chicago Fed, November 2026, Table 1",
    url: "https://www.chicagofed.org/-/media/publications/working-papers/2026/wp2026-22.pdf?sc_lang=en#page=18",
  },
  {
    label: "Customer service",
    result: "15% more problems solved per hour",
    text: "Researchers compared how many cases customer service agents handled with and without AI at one company. The biggest gains went to newer agents.",
    source: "Brynjolfsson, Li & Raymond, 2025",
    url: "https://doi.org/10.1093/qje/qjae044",
  },
  {
    label: "Young workers",
    result: "Fewer people in jobs AI could change most",
    text: "From November 2022 to June 2026, employment for 22- to 25-year-olds fell about 11% in jobs with more tasks AI could do. It rose about 10% in other jobs in the same payroll study.",
    source: "Stanford / ADP, August 2026 study",
    url: "https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/",
  },
  {
    label: "U.S. employment",
    result: "Is AI changing the mix of U.S. jobs?",
    text: "Through October 2026, Yale found no clear link between AI use and changes in the kinds of jobs Americans hold. National figures can hide changes for younger workers.",
    source: "The Budget Lab at Yale, December 2026 update",
    url: "https://interactives.budgetlab.yale.edu/tools/ai-labor-market-tracker/",
  },
  {
    label: "Forecasts",
    result: "What happens to the time AI saves?",
    text: "A company could cut hours or use that time to serve more customers. Try changing how quickly companies adopt AI and how much new work they create.",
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
        How many jobs could AI change?
      </h2>
      <p className="mt-2 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
        Counting people who use AI at work tells us little about job losses. To see where employment has grown or shrunk, researchers check payrolls.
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
        <Link href="/predictions/early-career-employment-decline" className={link}>Compare studies of young workers &rarr;</Link>
        <Link href="/task-visualizer" className={link}>Look up tasks in your job &rarr;</Link>
        <Link href="/j-curve" className={link}>Why productivity gains can take time &rarr;</Link>
      </div>
    </section>
  );
}
