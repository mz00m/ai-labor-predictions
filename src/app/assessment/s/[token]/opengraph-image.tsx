import { shareCard } from "@/lib/social/card";
import { getAssessmentByShareToken } from "@/lib/assessment/db";
import { formatHeadlineRange } from "@/lib/assessment/headline";
import { toPublicReport } from "@/lib/assessment/public-report";

export const runtime = "nodejs";
export const alt = "An AI action plan from jobsdata.ai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TOKEN_RE = /^[a-f0-9]{32}$/;

export default async function OGImage({ params }: { params: Promise<{ token: string }> }) {
  let orgName = "An AI action plan";
  let range: string | null = null;
  let taskCount = 0;

  const { token } = await params;
  if (TOKEN_RE.test(token)) {
    const assessment = await getAssessmentByShareToken(token);
    const data = assessment ? toPublicReport(assessment) : null;
    if (data) {
      const name = data.organizationName.trim();
      if (name && name.length <= 85 && !/\S{28}/.test(name)) orgName = name;
      const headline = data.headline;
      if (headline) {
        range = formatHeadlineRange(headline);
        taskCount = headline.taskCount;
      }
    }
  }

  return shareCard({
    title: orgName,
    section: "AI action plan",
    note: range ? `Modeled savings · ${range} hours a week across ${taskCount} ${taskCount === 1 ? "task" : "tasks"}` : undefined,
  }, true);
}
