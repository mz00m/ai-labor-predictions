"use client";

const ROWS = [
  {
    comparison: "vs. Electrification",
    historical: "~40 yrs from dynamo (1880s) to productivity gains (1920s); only 3% of residences had electric lighting by 1900",
    ai: "~2–3 yrs: 39% of US adults using genAI by Aug 2024; ChatGPT reached 100M users in 60 days",
    ratio: "8–12\u00d7",
    source: "David (1990); Bick, Blandin & Deming (2025); Epoch AI",
  },
  {
    comparison: "vs. PC / Internet",
    historical: "PC: 20% adoption 3 yrs after IBM PC (1981); Internet: 20% two yrs after commercial opening (1995)",
    ai: "GenAI: 39% adoption 2 yrs after ChatGPT launch, nearly double the PC rate at a comparable stage",
    ratio: "2\u20135\u00d7",
    source: "Bick, Blandin & Deming (NBER 32966, 2024); Census",
  },
  {
    comparison: "vs. Enterprise adoption",
    historical: "10–25 yrs historically",
    ai: "33% \u2192 88% in 2 yrs (McKinsey); but Census BTOS shows only 23.8% of firms actively using AI (Sep 2026)",
    ratio: "5\u201312\u00d7",
    source: "McKinsey AI Survey (2023\u20132025); Census BTOS (2026)",
  },
];

export default function DiffusionComparison() {
  return (
    <div id="diffusion-comparison">
      <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] mb-3">
        Source Data
      </p>
      <h3 className="text-2xl sm:text-heading-sm font-bold text-[var(--foreground)] leading-tight mb-2">
        How fast could AI spread?
      </h3>
      <p className="text-sm text-[var(--muted)] leading-[1.7] mb-4 max-w-[600px]">
        These rough estimates compare different milestones. Trying a tool takes less time than changing how a factory runs.
      </p>

      {/* Table - desktop */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-strong">
              <th className="py-2.5 pr-4 text-2xs font-bold uppercase tracking-wider text-[var(--muted)]">
                Comparison
              </th>
              <th className="py-2.5 pr-4 text-2xs font-bold uppercase tracking-wider text-[var(--muted)]">
                Historical
              </th>
              <th className="py-2.5 pr-4 text-2xs font-bold uppercase tracking-wider text-[var(--muted)]">
                AI
              </th>
              <th className="py-2.5 pr-4 text-2xs font-bold uppercase tracking-wider text-[var(--accent)]">
                Ratio
              </th>
              <th className="py-2.5 text-2xs font-bold uppercase tracking-wider text-[var(--muted)]">
                Source
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr
                key={r.comparison}
                className={
                  i < ROWS.length - 1 ? "border-b border-divider" : ""
                }
              >
                <td className="py-3 pr-4 font-semibold text-[var(--foreground)] whitespace-nowrap">
                  {r.comparison}
                </td>
                <td className="py-3 pr-4 text-[var(--muted)]">
                  {r.historical}
                </td>
                <td className="py-3 pr-4 text-[var(--foreground)]">{r.ai}</td>
                <td className="py-3 pr-4">
                  <span className="text-base font-bold text-[var(--accent)]">
                    {r.ratio}
                  </span>
                </td>
                <td className="py-3 text-xs text-[var(--muted)] italic">
                  {r.source}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards - mobile */}
      <div className="sm:hidden space-y-3">
        {ROWS.map((r) => (
          <div
            key={r.comparison}
            className="border border-card rounded-lg p-3.5"
          >
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-sm font-semibold text-[var(--foreground)]">
                {r.comparison}
              </span>
              <span className="text-md font-bold text-[var(--accent)]">
                {r.ratio}
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div>
                <span className="text-[var(--muted)]">Historical: </span>
                <span className="text-[var(--foreground)]">{r.historical}</span>
              </div>
              <div>
                <span className="text-[var(--muted)]">AI: </span>
                <span className="text-[var(--foreground)]">{r.ai}</span>
              </div>
              <div className="text-2xs text-[var(--muted)] italic pt-1">
                {r.source}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Caveat */}
      <p className="text-xs text-[var(--muted)] leading-[1.6] mt-4 italic">
        Census and McKinsey surveyed different groups and asked different questions. Their percentages aren’t directly comparable.
      </p>
    </div>
  );
}
