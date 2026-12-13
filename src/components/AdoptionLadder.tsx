"use client";

/**
 * Adoption Ladder - a horizontal stacked bar showing the AI adoption spectrum.
 *
 * The key insight: Census BTOS says about 24% of firms used AI in the past two
 * weeks, while McKinsey's State of AI says 88%. Both are correct - they measure
 * different units and thresholds. This visualization reconciles them.
 */

const RUNGS = [
  {
    label: "U.S. employers who used AI in the past two weeks",
    value: 24.6,
    source: "Census Bureau, Nov 15, 2026",
    color: "#5C61F6",
    description: "Firms that used AI in any business function in the past two weeks (BTOS Q7, cycle 202624)",
  },
  {
    label: "U.S. employers expecting to use AI within six months",
    value: 28.3,
    source: "Census Bureau, Nov 15, 2026",
    color: "#818CF8",
    description: "Firms that expect to use AI in the next six months (BTOS Q28, cycle 202624)",
  },
  {
    label: "U.S. workers who used generative AI on the job",
    value: 40.5,
    source: "St. Louis Fed, August 2026",
    color: "#A5B4FC",
    description: "Employed U.S. adults ages 18–64 who reported using generative AI for work (August 2026)",
  },
  {
    label: "Respondents who said their company uses AI",
    value: 88,
    source: "McKinsey State of AI, Nov 2025",
    color: "#C7D2FE",
    description: "Firms reporting AI use in at least one business function",
  },
];

export default function AdoptionLadder() {

  return (
    <div className="mt-6 mb-2">
      <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] mb-3">
        Who reported using AI?
      </p>

      <div className="space-y-2.5">
        {RUNGS.map((rung) => (
          <div key={rung.label}>
            <div className="flex justify-between gap-3 text-sm font-semibold leading-snug">
              <span>{rung.label}</span>
              <span className="tabular-nums">{rung.value}%</span>
            </div>
            <div aria-hidden="true" className="my-1 h-2 rounded-sm bg-black/5">
              <div className="h-full rounded-sm" style={{ width: rung.value + "%", backgroundColor: rung.color }} />
            </div>
            <p className="text-xs text-[var(--muted)]">{rung.source}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-[var(--muted)] mt-3 leading-relaxed opacity-70">
        Census asks U.S. employers about recent use. McKinsey asks volunteers whether their company uses AI at all.
      </p>
    </div>
  );
}
