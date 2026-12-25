import { describeProjection } from "./job-trend-ranking";
import { jobTrend } from "./job-trends";

export function jobPreview(slug: string) {
  const trend = jobTrend(slug);
  if (!trend) return {
    section: "Careers",
    description: "Explore military training, tasks and related civilian careers.",
  };

  const { roles, pay2025, jobs2025 } = trend;
  const scope = roles.length > 1 ? ` across ${roles.length} occupations` : "";
  const hourly = roles.length === 1 && roles[0].hourly ? roles[0].wage2025 : null;
  // A profile with multiple BLS occupations does not have a single median.
  const note = pay2025
    ? `U.S. median annual pay · $${pay2025.toLocaleString("en-US")} · BLS, May 2025`
    : hourly
      ? `U.S. median hourly pay · $${hourly.toFixed(2)} · BLS, May 2025`
      : `${jobs2025.toLocaleString("en-US")} U.S. jobs${scope} · BLS, 2025`;
  const guide = slug.startsWith("role/")
    ? "See typical training, pay and projected openings."
    : "Compare pay, tasks and related careers.";
  const description = `BLS projects ${describeProjection(trend)} in the U.S.${scope} from 2025 to 2035. ${guide}`;
  return { section: "Pay & careers", description, note };
}
