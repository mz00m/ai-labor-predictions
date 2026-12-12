// DSIT and LinkedIn, 8 June 2026. April 2026 year-over-year changes in the
// three-month rolling hiring rate. Preserve the precision of each figure.
export const ukReport =
  "https://www.gov.uk/government/publications/entry-level-hiring-in-the-uk-a-snapshot/a-snapshot-of-entry-level-hiring-in-the-uk#variation-beneath-the-headline";

// Figure 3 labels. These are the four functions with comparable seniority data.
export const hiringByFunction = [
  { name: "Engineering", entry: -19, senior: -10 },
  { name: "Finance", entry: -15, senior: -13 },
  { name: "Legal", entry: -12, senior: -20 },
  { name: "Sales", entry: -6, senior: -15 },
] as const;

// The bar spans the interval between zero and entry minus senior on a
// shared scale from −10 to +10 percentage points.
export function entryGap(entry: number, senior: number) {
  const points = entry - senior;
  return {
    points,
    left: (50 + Math.min(points, 0) * 5) + "%",
    width: Math.abs(points) * 5 + "%",
  };
}

// Figure 2 publishes 18 of 38 occupations. No senior series at this level.
export const entryByOccupation = [
  ["Accountant", -29.4],
  ["Graphic designer", -28.3],
  ["Software engineer", -26.8],
  ["Management accountant", -24.2],
  ["Product manager", -23.9],
  ["Project manager", -22.6],
  ["Receptionist", -20.8],
  ["Administrative assistant", -20.6],
  ["Paralegal", -19.8],
  ["Project engineer", -19.5],
  ["Sales assistant", 3.1],
  ["Teaching assistant", 3.2],
  ["Placement specialist", 3.3],
  ["Event specialist", 7.7],
  ["Support specialist", 15.0],
  ["Business development representative", 15.7],
  ["Sales development representative", 16.8],
  ["Retail assistant", 24.7],
] as const;
