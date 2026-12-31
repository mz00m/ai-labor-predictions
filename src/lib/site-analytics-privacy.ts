import type { BeforeSendEvent } from "@vercel/analytics/react";
import { publicFeedbackEventPath } from "./reader-feedback";

const allowedHosts = new Set(["jobsdata.ai", "www.jobsdata.ai"]);
const privatePath = /^\/(?:kb(?:\/|$)|test(?:\/|$)|api(?:\/|$)|assessment\/(?:admin|s)(?:\/|$))/;
const gatedAssessment = /^\/assessment\/(?:report|progress|dashboard)(?:\/|$)/;

export function filterSiteAnalytics(event: BeforeSendEvent): BeforeSendEvent | null {
  try {
    const url = new URL(event.url, "https://jobsdata.ai");
    if (!allowedHosts.has(url.hostname) || url.protocol !== "https:") return null;
    const path = decodeURIComponent(url.pathname);
    if (privatePath.test(path) || (event.type === "pageview" && gatedAssessment.test(path))) return null;
    url.search = "";
    url.hash = "";
    if (gatedAssessment.test(path)) url.pathname = "/assessment";
    else if (event.type === "event") {
      const family = publicFeedbackEventPath(path);
      if (family !== path) url.pathname = family;
    }
    return { ...event, url: url.toString() };
  } catch {
    return null;
  }
}
