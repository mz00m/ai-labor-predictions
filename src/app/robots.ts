import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    // Public reference pages and catalog are crawlable by default. Never list
    // private assessment/report flows or operational APIs in the crawl surface.
    rules: {
      userAgent: "*",
      allow: ["/", "/api/v1/"],
      disallow: ["/api/", "/assessment/admin", "/assessment/dashboard", "/assessment/progress", "/assessment/report", "/assessment/s/", "/kb", "/test/"],
    },
    sitemap: "https://jobsdata.ai/sitemap.xml",
  };
}
