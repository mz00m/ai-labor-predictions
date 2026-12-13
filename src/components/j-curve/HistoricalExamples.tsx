"use client";

import { useState } from "react";

interface Example {
  id: string;
  era: string;
  technology: string;
  color: string;
  investmentPhase: string;
  investmentYears: string;
  paradox: string;
  payoff: string;
  payoffYears: string;
  intangibles: string[];
  keyFact: string;
}

const EXAMPLES: Example[] = [
  {
    id: "electricity",
    era: "1880s-1920s",
    technology: "Electricity",
    color: "#f59e0b",
    investmentPhase:
      "Early factories replaced steam engines with electric motors. Bigger gains came when each machine got its own motor and managers rearranged the floor.",
    investmentYears: "~40 years",
    paradox:
      "Electric motors spread long before productivity growth took off.",
    payoff:
      "U.S. manufacturers used labor and equipment more efficiently. Industries using the most electricity led the way.",
    payoffYears: "~40 years after introduction",
    intangibles: [
      "Factory redesign & new floor plans",
      "New management practices",
      "Training on individual motors",
      "Redesigned production processes",
    ],
    keyFact:
      "Electric motors represented less than 5% of mechanical power in factories by 1900, despite being commercially available since the 1880s.",
  },
  {
    id: "it",
    era: "1970s-2000s",
    technology: "Computers",
    color: "#5C61F6",
    investmentPhase:
      "Companies bought computers, wrote software and trained employees to use both.",
    investmentYears: "~20 years",
    paradox:
      "Robert Solow's 1987 observation: \"You can see the computer age everywhere but in the productivity statistics.\"",
    payoff:
      "Productivity growth picked up in the late 1990s. Researchers estimate that counting overlooked investments would raise measured productivity by 11.3% in 2004 and 15.9% in 2017.",
    payoffYears: "~20-30 years after widespread adoption",
    intangibles: [
      "Enterprise software development",
      "Changes to daily work",
      "IT training & digital literacy",
      "Organizational restructuring",
    ],
    keyFact:
      "$1 of computer hardware/software is associated with $10-12 of total market value when intangible complements are included.",
  },
  {
    id: "ai",
    era: "Since the 2020s",
    technology: "Artificial Intelligence",
    color: "#ef4444",
    investmentPhase:
      "Companies are building AI systems, training staff and changing how teams work.",
    investmentYears: "Under way",
    paradox:
      "National data can’t tell us how much AI has raised productivity.",
    payoff:
      "Once teams learn to use AI, they may finish more work per hour.",
    payoffYears: "Unknown",
    intangibles: [
      "Preparing data",
      "Adding AI to daily tasks",
      "Training staff",
      "New products & business models",
    ],
    keyFact:
      "A company can roll out software faster than it can rebuild a factory.",
  },
];

export default function HistoricalExamples() {
  const [active, setActive] = useState("electricity");
  const [visible, setVisible] = useState(true);
  const example = EXAMPLES.find((e) => e.id === active)!;

  function switchTab(id: string) {
    if (id === active) return;
    setVisible(false);
    setTimeout(() => {
      setActive(id);
      setVisible(true);
    }, 150);
  }

  return (
    <div className="space-y-4">
      {/* Tab selector */}
      <div className="grid grid-cols-1 gap-1.5 sm:flex sm:flex-wrap">
        {EXAMPLES.map((ex) => (
          <button
            key={ex.id}
            onClick={() => switchTab(ex.id)}
            className="min-h-11 flex-1 rounded-md px-3 py-2 text-left text-sm font-bold sm:text-center"
            style={{
              backgroundColor:
                active === ex.id ? ex.color + "15" : "transparent",
              color: active === ex.id ? ex.color : "var(--muted)",
              border: `1.5px solid ${active === ex.id ? ex.color + "40" : "rgba(0,0,0,0.06)"}`,
            }}
          >
            {ex.technology}
            <span className="block text-2xs font-medium opacity-60 mt-0.5 normal-case tracking-normal">
              {ex.era}
            </span>
          </button>
        ))}
      </div>

      {/* Content card */}
      <div
        className="rounded-lg border overflow-hidden transition-opacity duration-150"
        style={{
          borderColor: example.color + "30",
          opacity: visible ? 1 : 0,
        }}
      >
        {/* Key fact banner */}
        <div
          className="px-4 py-2.5 text-sm font-medium"
          style={{
            backgroundColor: example.color + "10",
            color: example.color,
          }}
        >
          {example.keyFact}
        </div>

        <div className="px-4 py-4 space-y-4">
          {/* Timeline bar */}
          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2 py-1 rounded"
              style={{ backgroundColor: example.color + "10", color: example.color }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {example.id === "ai" ? "Ongoing" : example.investmentYears}
            </div>
            <span className="text-xs text-[var(--muted)]">
              {example.id === "ai"
                ? "investment phase"
                : "from introduction to productivity surge"}
            </span>
          </div>

          {/* Two-column layout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Investment phase */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                Investment Phase
              </h4>
              <p className="text-base text-[var(--foreground)] leading-relaxed">
                {example.investmentPhase}
              </p>
            </div>

            {/* The paradox */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                The Paradox
              </h4>
              <p className="text-base text-[var(--foreground)] leading-relaxed italic">
                {example.paradox}
              </p>
            </div>
          </div>

          {/* Payoff */}
          <div
            className="rounded-md px-3 py-2.5"
            style={{ backgroundColor: example.color + "08" }}
          >
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-1">
              The Payoff ({example.payoffYears})
            </h4>
            <p className="text-base text-[var(--foreground)] leading-relaxed">
              {example.payoff}
            </p>
          </div>

          {/* Intangible investments */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-2">
              Hidden Intangible Investments
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {example.intangibles.map((item) => (
                <span
                  key={item}
                  className="text-xs font-medium px-2 py-1 rounded-full border"
                  style={{
                    borderColor: example.color + "30",
                    color: example.color,
                    backgroundColor: example.color + "08",
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
