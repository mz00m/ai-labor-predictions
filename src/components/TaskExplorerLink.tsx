"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { taskJourney } from "@/lib/task-journey";

/** Only record where this public navigation link appeared, never who clicked it. */
export default function TaskExplorerLink({ placement, className, children }: {
  placement: "home" | "overall-displacement" | "creative-displacement";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href="/task-visualizer" className={className}
      onNavigate={() => taskJourney.begin(placement)}>
      {children}
    </Link>
  );
}
