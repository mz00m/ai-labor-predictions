"use client";

import { usePathname } from "next/navigation";

export default function MainWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAssessment = pathname.startsWith("/assessment");
  // /map ships its own full-width layout so the regional explorer can render
  // edge-to-edge. The page's downstream sections are constrained internally.
  const isMap = pathname.startsWith("/map");

  if (isAssessment || isMap) {
    return <>{children}</>;
  }

  if (pathname === "/") {
    return <main id="main-content" tabIndex={-1} className="overflow-x-clip"><div className="max-w-5xl mx-auto px-4 sm:px-10 pt-2 pb-16 sm:pt-5">{children}</div></main>;
  }

  const researchGutter = pathname.startsWith("/predictions") || pathname === "/research" || pathname === "/data-sources" || pathname.startsWith("/jobs");
  return (
    <main id="main-content" tabIndex={-1} className={`max-w-5xl mx-auto ${researchGutter ? "px-4 pt-5" : "px-6 pt-9"} sm:px-10 pb-16 sm:pt-14`}>
      {children}
    </main>
  );
}

export function FooterWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/assessment")) return null;
  return <>{children}</>;
}
