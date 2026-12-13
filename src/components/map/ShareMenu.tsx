"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr/Check";
import { EnvelopeSimpleIcon } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { ExportIcon } from "@phosphor-icons/react/dist/ssr/Export";
import { LinkSimpleIcon } from "@phosphor-icons/react/dist/ssr/LinkSimple";
import { LinkedinLogoIcon } from "@phosphor-icons/react/dist/ssr/LinkedinLogo";
import { XLogoIcon } from "@phosphor-icons/react/dist/ssr/XLogo";

/**
 * Compact "Share" dropdown for /map. Pulls the current region context
 * (label + key stat + share URL) and exposes one-click share to
 * Twitter/X, LinkedIn, and Copy link.
 *
 * The URL is whatever the parent computed from the current selection —
 * see `RegionalExplorer.shareUrl`. We don't construct it here so the
 * deep-link encoding logic stays in one place.
 */

export interface ShareContext {
  /** Pretty region label, e.g. "Travis County, TX" or "Risk Map". */
  label: string;
  /** Headline stat, e.g. "42% of jobs in automation-risk occupations". */
  stat?: string;
  /** Full sentence to include in social posts. */
  fullText: string;
  /** Absolute URL pointing at the current selection. */
  url: string;
}

interface Props {
  context: ShareContext;
}

export default function ShareMenu({ context }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(context.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Fallback for browsers without clipboard API
      window.prompt("Copy this link:", context.url);
    }
  }

  function tweetUrl() {
    const text = encodeURIComponent(context.fullText);
    const url = encodeURIComponent(context.url);
    return `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
  }

  function linkedinUrl() {
    // LinkedIn pulls title/description from the page's OG meta when the
    // article-share URL is used; passing url=… is enough.
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(context.url)}`;
  }

  function emailUrl() {
    const subject = encodeURIComponent(`AI labor risk — ${context.label}`);
    const body = encodeURIComponent(`${context.fullText}\n\n${context.url}`);
    return `mailto:?subject=${subject}&body=${body}`;
  }

  const LinkStatusIcon = copied ? CheckIcon : LinkSimpleIcon;

  return (
    <div className="relative inline-block ml-auto sm:ml-0" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-card rounded-md text-2xs text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-black/[0.02] transition-colors"
        aria-expanded={open}
        aria-haspopup="menu"
        title="Share this view"
      >
        <ExportIcon size={16} className="shrink-0" aria-hidden="true" />
        <span>Share</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-1 z-30 w-[260px] bg-white border border-card rounded-md shadow-md overflow-hidden text-sm"
        >
          <div className="px-3 py-2 border-b border-card bg-[#FAFAFA]">
            <div className="text-2xs text-[var(--muted)] uppercase tracking-wider mb-0.5">
              Sharing
            </div>
            <div className="font-semibold text-[var(--foreground)] text-2xs leading-tight truncate">
              {context.label}
            </div>
            {context.stat && (
              <div className="text-2xs text-[var(--muted)] mt-0.5 leading-tight">
                {context.stat}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={copyLink}
            className="w-full text-left flex items-center gap-2 px-3 py-2 hover:bg-black/[0.03] transition-colors text-xs"
            role="menuitem"
          >
            <LinkStatusIcon size={16} className="shrink-0" aria-hidden="true" />
            <span className="flex-1">{copied ? "Copied!" : "Copy link"}</span>
            <span className="font-mono text-2xs text-[var(--muted)] opacity-60 truncate max-w-[120px]">
              {trimUrl(context.url)}
            </span>
          </button>

          <a
            href={tweetUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 hover:bg-black/[0.03] transition-colors text-xs"
            role="menuitem"
          >
            <XLogoIcon size={16} className="shrink-0" aria-hidden="true" />
            <span>Share on X / Twitter</span>
          </a>

          <a
            href={linkedinUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 hover:bg-black/[0.03] transition-colors text-xs"
            role="menuitem"
          >
            <LinkedinLogoIcon size={16} className="shrink-0" aria-hidden="true" />
            <span>Share on LinkedIn</span>
          </a>

          <a
            href={emailUrl()}
            className="flex items-center gap-2 px-3 py-2 hover:bg-black/[0.03] transition-colors text-xs border-t border-card"
            role="menuitem"
          >
            <EnvelopeSimpleIcon size={16} className="shrink-0" aria-hidden="true" />
            <span>Email this view</span>
          </a>
        </div>
      )}
    </div>
  );
}

function trimUrl(url: string): string {
  try {
    const u = new URL(url);
    const tail = u.search ? `${u.pathname}${u.search}` : u.pathname;
    return tail.length > 30 ? `…${tail.slice(-30)}` : tail;
  } catch {
    return url.slice(-30);
  }
}
