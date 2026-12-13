import { getAutomationPercentAtYear, OCCUPATION_GROUPS } from "@/data/economy-occupations";

// CPS Table 11 reports employment in thousands and shares to one decimal.
// Preserve that precision until display. OEWS only supplies the wage inputs
// and pay groups for this view, never its population weights.
export const composition = OCCUPATION_GROUPS.map(group => {
  const { id, shortTitle, incomeTier, cpsWorkers, womenPercent } = group;
  const women = cpsWorkers * womenPercent / 100;
  return {
    id, shortTitle, incomeTier, cpsWorkers, womenPercent,
    women, men: cpsWorkers - women,
    score: getAutomationPercentAtYear(group, 2030),
  };
}).sort((a, b) => b.womenPercent - a.womenPercent);

export function summarizeComposition(rows: typeof composition) {
  const sum = (sex: "women" | "men") => rows.reduce((n, r) => n + r[sex], 0);
  const average = (sex: "women" | "men") =>
    rows.reduce((n, r) => n + r[sex] * r.score, 0) / sum(sex);
  const women = sum("women");
  const people = women + sum("men");
  const womenScore = average("women");
  const menScore = average("men");
  return { people, women, womenPercent: women / people * 100, womenScore, menScore, gap: womenScore - menScore };
}
