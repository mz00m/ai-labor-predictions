"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { freshnessLabel } from "./freshness-label";

export default function ResearchFreshness({ published }: { published: string }) {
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
  const { prefix, date } = freshnessLabel(published, now);
  return <Link href="/research">{prefix}<time dateTime={published}>{date}</time></Link>;
}
