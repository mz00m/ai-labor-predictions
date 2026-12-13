"use client";

import { useState } from "react";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr/Check";
import { LinkSimpleIcon } from "@phosphor-icons/react/dist/ssr/LinkSimple";
import { LinkedinLogoIcon } from "@phosphor-icons/react/dist/ssr/LinkedinLogo";
import { XLogoIcon } from "@phosphor-icons/react/dist/ssr/XLogo";

interface ShareSectionBarProps {
  url: string;
  title: string;
  description?: string;
}

export default function ShareSectionBar({
  url,
  title,
  description,
}: ShareSectionBarProps) {
  const [copied, setCopied] = useState(false);

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function shareTwitter() {
    const text = encodeURIComponent(
      description ? `${title} | ${description}` : title
    );
    const u = encodeURIComponent(url);
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${u}`,
      "_blank",
      "noopener"
    );
  }

  function shareLinkedIn() {
    const u = encodeURIComponent(url);
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      "_blank",
      "noopener"
    );
  }

  const LinkStatusIcon = copied ? CheckIcon : LinkSimpleIcon;

  return (
    <div className="mt-8 rounded-xl bg-white/[0.05] dark:bg-white/[0.07] border border-white/[0.1] dark:border-white/[0.12]">
      <div className="px-5 pt-4 pb-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
          Share this view
        </span>
      </div>
      <div className="flex items-center gap-3 px-5 pb-4 pt-2 flex-wrap">
        <button
          onClick={copyToClipboard}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-md font-semibold rounded-lg bg-[var(--accent)] text-white hover:opacity-90 transition-opacity shadow-sm"
        >
          <LinkStatusIcon size={18} aria-hidden="true" />
          {copied ? "Copied" : "Copy link"}
        </button>

        <button
          onClick={shareTwitter}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-md font-medium rounded-lg bg-white/[0.08] dark:bg-white/[0.1] text-[var(--foreground)] hover:bg-white/[0.15] dark:hover:bg-white/[0.18] transition-colors border border-white/[0.06] dark:border-white/[0.1]"
        >
          <XLogoIcon size={18} aria-hidden="true" />
          Share
        </button>

        <button
          onClick={shareLinkedIn}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-md font-medium rounded-lg bg-white/[0.08] dark:bg-white/[0.1] text-[var(--foreground)] hover:bg-white/[0.15] dark:hover:bg-white/[0.18] transition-colors border border-white/[0.06] dark:border-white/[0.1]"
        >
          <LinkedinLogoIcon size={18} aria-hidden="true" />
          LinkedIn
        </button>
      </div>
    </div>
  );
}
