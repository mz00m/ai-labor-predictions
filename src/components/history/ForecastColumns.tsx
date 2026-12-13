"use client";

const FORECASTS = [
  {
    term: "Near Term",
    range: "1–3 years",
    historicalRange: "5\u201315 years",
    color: "#dc2626",
    colorLight: "#fef2f2",
    points: [
      "Companies may hire fewer people for routine writing, coding and support.",
      "Some people shift to checking AI’s work and training the tools.",
    ],
  },
  {
    term: "Medium Term",
    range: "3–7 years",
    historicalRange: "15\u201330 years",
    color: "#d97706",
    colorLight: "#fffbeb",
    points: [
      "New ways of working could start to raise output per hour (Brynjolfsson, Rock & Syverson, 2021).",
      "Whether pay rises too depends on how employers share the gains.",
    ],
  },
  {
    term: "Long Term",
    range: "7–15 years",
    historicalRange: "30\u201350 years",
    color: "#059669",
    colorLight: "#ecfdf5",
    points: [
      "Many jobs could combine AI tools with human judgment.",
      "Demand could grow for hands-on services such as caregiving.",
    ],
  },
];

export default function ForecastColumns() {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {FORECASTS.map((f) => (
          <div
            key={f.term}
            className="border border-card rounded-lg overflow-hidden"
          >
            {/* Header */}
            <div
              className="px-4 py-3"
              style={{ backgroundColor: f.colorLight }}
            >
              <h4
                className="text-md font-bold"
                style={{ color: f.color }}
              >
                {f.term}
              </h4>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className="text-sm font-semibold"
                  style={{ color: f.color }}
                >
                  {f.range}
                </span>
                <span className="text-2xs text-[var(--muted)]">
                  Past inventions · {f.historicalRange}
                </span>
              </div>
            </div>

            {/* Points */}
            <ul className="p-4 space-y-3">
              {f.points.map((point, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                    style={{ backgroundColor: f.color }}
                  />
                  <span className="text-sm text-[var(--muted)] leading-relaxed">
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Historical calibration note */}
      <div className="mt-6 border-l-2 border-strong pl-4 py-1">
        <p className="text-xs text-[var(--muted)] leading-relaxed italic">
          These dates assume jobs change faster as AI spreads. We drew on surveys of businesses (McKinsey) and U.S. adults (Bick et al., 2024), and on historical research by Deming, Ong &amp; Summers (2025).
        </p>
      </div>
    </div>
  );
}
