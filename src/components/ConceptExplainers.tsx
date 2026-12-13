import Link from "next/link";

const concepts = [
  {
    title: "How did past inventions change jobs?",
    href: "/history",
    description:
      "Compare steam engines, electricity and computers with AI.",
    accent: "border-purple-400/60",
    tag: "History",
  },
  {
    title: "Does AI help people work faster?",
    href: "/productivity",
    description:
      "See what changed when workers tried AI on specific tasks.",
    accent: "border-blue-400/60",
    tag: "Productivity",
  },
  {
    title: "Which tasks could AI change?",
    href: "/task-visualizer",
    description:
      "Find your job and see which parts still need a person.",
    accent: "border-emerald-400/60",
    tag: "Your tasks",
  },
  {
    title: "What could an employer do?",
    href: "/signals#productivity-paths",
    description:
      "A team could shrink, serve more customers or offer a new service.",
    accent: "border-red-400/60",
    tag: "Hiring",
  },
  {
    title: "Can lower prices create jobs?",
    href: "/demand-elasticity",
    description:
      "Try a price cut and see how much more customers might buy.",
    accent: "border-cyan-400/60",
    tag: "Demand elasticity",
  },
  {
    title: "Why can work slow down at first?",
    href: "/j-curve",
    description:
      "Learning a new tool takes time before it saves time.",
    accent: "border-amber-400/60",
    tag: "J-Curve",
  },
];

export default function ConceptExplainers() {
  return (
    <section className="mt-16 mb-4">
      <h3 className="text-base font-bold uppercase tracking-widest text-[var(--muted)] mb-5">
        AI and jobs explained
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {concepts.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className={`group concept-card block border-l-[3px] ${c.accent} rounded-r-lg p-4 sm:p-5 no-underline`}
          >
            <span className="text-2xs font-bold uppercase tracking-widest text-[var(--muted)] opacity-60">
              {c.tag}
            </span>
            <h4 className="text-lg font-bold text-[var(--foreground)] mt-1 mb-2 group-hover:text-[var(--accent)] transition-colors">
              {c.title}
              <span className="concept-arrow inline-block ml-1.5 text-sm opacity-0">
                &rarr;
              </span>
            </h4>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              {c.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
