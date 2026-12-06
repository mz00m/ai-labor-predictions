"use client";

import { Analytics } from "@vercel/analytics/react";
import { filterSiteAnalytics } from "@/lib/site-analytics-privacy";

export default function SiteAnalytics() {
  return <Analytics beforeSend={filterSiteAnalytics} />;
}
