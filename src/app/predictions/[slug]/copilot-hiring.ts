// Raymond & Dillon, arXiv:2611.31083v1, Appendix Table A.9, Panel A, columns 3–4.
export const COPILOT_SOURCE_ID = "raymond-dillon-ai-assisted-programming-2026";
export const COPILOT_PAPER = "https://arxiv.org/html/2611.31083v1#A4";
export const copilotQuarterlyHires = [
  { quarter: 1, estimate: -.365, low: -1.351, high: .354 },
  { quarter: 2, estimate: -.467, low: -1.205, high: .083 },
  { quarter: 3, estimate: -.391, low: -1.020, high: .046 },
  { quarter: 4, estimate: -.340, low: -.948, high: .088 },
].map(({quarter, estimate, low, high}) => ({
  quarter, estimate: 100 * Math.expm1(estimate), low: 100 * Math.expm1(low), high: 100 * Math.expm1(high),
}));

export const percentLabel = (value: number) => {
  const rounded = Math.round(value);
  return (rounded < 0 ? "−" : rounded > 0 ? "+" : "") + Math.abs(rounded) + "%";
};
