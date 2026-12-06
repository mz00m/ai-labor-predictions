"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

/** Only record where this public navigation link appeared, never who clicked it. */
export default function TaskExplorerLink({ placement, className, children }: {
  placement: "home" | "overall-displacement" | "creative-displacement";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href="/task-visualizer" className={className}
      onClick={() => trackEvent("task_explorer_open", { placement })}>
      {children}
    </Link>
  );
}
