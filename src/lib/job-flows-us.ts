// BLS Business Employment Dynamics, Table 1. Seasonally adjusted U.S.
// private-sector jobs in thousands, by workplace. Keep each release together
// because BLS revises the preceding quarters when new data are published.
export const bedRelease = "https://www.bls.gov/news.release/archives/cewbd_10282026.htm";
export const quarters = [
  { end: "Mar 2025", expanding: 5942, opening: 1635, shrinking: 5909, closing: 1406, net: 262 },
  { end: "Jun 2025", expanding: 6089, opening: 1509, shrinking: 6347, closing: 1546, net: -295 },
  { end: "Sep 2025", expanding: 5918, opening: 1600, shrinking: 6151, closing: 1482, net: -115 },
  { end: "Dec 2025", expanding: 6194, opening: 1665, shrinking: 5818, closing: 1432, net: 609 },
  { end: "Mar 2026", expanding: 5900, opening: 1481, shrinking: 5829, closing: 1464, net: 88 },
].map(row => ({
  ...row, gains: row.expanding + row.opening, losses: row.shrinking + row.closing,
}));

// June 2026 Ramp / Revelio Labs, Tables 1 and 3. Regression estimates
// compare heavy spenders with firms that started spending at that level later.
export const rampStudy = {
  url: "https://ramp.com/data/ai-jobs-impact/paper#page=25",
  firms: 21559, high: 1664, total: 10.2, entry: 12,
};
export const nyFedStudy = {
  url: "https://libertystreeteconomics.newyorkfed.org/2026/09/businesses-are-using-ai-to-transform-work-not-cut-jobs/",
  more: 13, fewer: 15,
};
export const gustoStudy = {
  url: "https://gusto.com/resources/gusto-insights/new-business-formation-2026",
  surveyed: 1051, usedAI: 60,
};
