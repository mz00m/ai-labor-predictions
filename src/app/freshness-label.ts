const zone = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
});
const months = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];

function easternDay(now: Date) {
  const parts = zone.formatToParts(now);
  return ["year", "month", "day"].map((key) => parts.find((part) => part.type === key)?.value).join("-");
}

export function freshnessLabel(published: string, now?: Date, compact = false) {
  const [year, month, day] = published.split("-").map(Number);
  const today = now && easternDay(now);
  const previousDay = today && new Date(Date.parse(today) - 86_400_000).toISOString().slice(0, 10);
  const relative = compact ? "" : published === today ? "today, " : published === previousDay ? "yesterday, " : "";
  const yearSuffix = today && Number(today.slice(0, 4)) !== year && !relative ? `, ${year}` : "";
  return { prefix: "Updated " + relative, date: `${months[month - 1]} ${day}${yearSuffix}` };
}
