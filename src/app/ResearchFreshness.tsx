"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { freshnessLabel } from "./freshness-label";

export default function ResearchFreshness({ published, sourceCount }: { published: string; sourceCount?: number }) {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 60_000);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);
  const compact = sourceCount !== undefined;
  const { prefix, date } = freshnessLabel(published, now, compact);
  return <Link href="/research" title={compact ? "Distinct public links in the research library" : undefined}>
    {compact && `${sourceCount.toLocaleString("en-US")} sources · `}{prefix}<time dateTime={published}>{date}</time>
  </Link>;
}
