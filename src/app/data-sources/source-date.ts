const day = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", year: "numeric", day: "numeric" });
const month = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", year: "numeric" });

export function formatSourceDate(iso: string) {
  if (/^\d{4}$/.test(iso)) return iso;
  const value = Date.parse(iso);
  if (!Number.isFinite(value)) return "Unknown";
  return (/^\d{4}-\d{2}$/.test(iso) ? month : day).format(value);
}
