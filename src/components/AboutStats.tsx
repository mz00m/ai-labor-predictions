"use client";

import { useEffect, useState } from "react";

interface AboutStatsProps {
  totalCost: string;
  through: string;
}

export default function AboutStats({ totalCost, through }: AboutStatsProps) {
  const [commitCount, setCommitCount] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/commit-count")
      .then((res) => res.json())
      .then((data) => {
        if (data.commitCount) setCommitCount(data.commitCount);
      })
      .catch(() => {});
  }, []);

  return (
    <p className="text-md text-[var(--muted)] leading-relaxed">
      JobsData started on <time dateTime="2026-02-22">February 22, 2026</time>.
      {commitCount !== null ? (
        <>
          {" "}GitHub records{" "}
          <span className="font-medium text-[var(--foreground)]">{commitCount}</span>{" "}
          updates to the site’s code and data.
        </>
      ) : null}{" "}
      Estimated costs through <time dateTime={through}>{new Date(through).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" })}</time> were {totalCost}.
    </p>
  );
}
