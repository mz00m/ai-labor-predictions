// Four May 2025 Occupational Outlook Handbook profiles publish only an
// hourly median in Quick Facts. Their stored model inputs assume 2,080 hours.
// Keep that convention out of reported annual earnings and annual pay rankings.
// The two grouped profiles use the Handbook median, not a mean of role medians.
const hourly = new Map([
  ["actors", 29.05],
  ["announcers", 22.50],
  ["dancers-and-choreographers", 25.40],
  ["musicians-and-singers", 47.80],
]);

export function handbookPay({ slug, pay }: { slug: string; pay: number | null }) {
  const rate = hourly.get(slug);
  if (rate != null) return { value: rate, hourly: true, display: "$" + rate.toFixed(2) + "/hr" };
  if (!pay || pay < 0 || !Number.isFinite(pay)) return null;
  return { value: pay, hourly: false, display: "$" + pay.toLocaleString("en-US") + "/yr" };
}

// Keep hourly rates in a separate block after salaries, missing data last.
export function compareHandbookPay(
  a: Parameters<typeof handbookPay>[0], b: Parameters<typeof handbookPay>[0], direction: 1 | -1,
) {
  const first = handbookPay(a);
  const second = handbookPay(b);
  if (!first || !second) return Number(!!second) - Number(!!first);
  return Number(first.hourly) - Number(second.hourly) || (first.value - second.value) * direction;
}
