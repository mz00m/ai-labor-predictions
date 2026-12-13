"use client";

import { useState, useRef } from "react";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr/Check";
import { CodeIcon } from "@phosphor-icons/react/dist/ssr/Code";
import { CopyIcon } from "@phosphor-icons/react/dist/ssr/Copy";
import { LinkSimpleIcon } from "@phosphor-icons/react/dist/ssr/LinkSimple";
import { LinkedinLogoIcon } from "@phosphor-icons/react/dist/ssr/LinkedinLogo";
import { QuotesIcon } from "@phosphor-icons/react/dist/ssr/Quotes";
import { XLogoIcon } from "@phosphor-icons/react/dist/ssr/XLogo";

interface ShareCiteBarProps {
  slug: string;
  title: string;
  value?: number;
  unit: string;
  sourceCount: number;
  timeHorizon: string;
}

type CiteFormat = "plain" | "apa" | "bibtex";

export default function ShareCiteBar({
  slug,
  title,
  value,
  unit,
  sourceCount,
  timeHorizon,
}: ShareCiteBarProps) {
  const [showCite, setShowCite] = useState(false);
  const [citeFormat, setCiteFormat] = useState<CiteFormat>("plain");
  const [copied, setCopied] = useState<string | null>(null);
  const [showEmbed, setShowEmbed] = useState(false);
  const citeRef = useRef<HTMLDivElement>(null);

  const url = `https://jobsdata.ai/predictions/${slug}`;
  const today = new Date().toISOString().slice(0, 10);
  const unitSymbol = unit.includes("%") ? "%" : "";
  const shareHeadline = value === undefined ? title : `${title}: ${value}${unitSymbol}`;
  const shareText = `${shareHeadline} | based on ${sourceCount} sources. ${url}`;

  const citations: Record<CiteFormat, string> = {
    plain: `jobsdata.ai. "${title}." jobsdata.ai/predictions/${slug}. Accessed ${today}. Based on ${sourceCount} sources.`,
    apa: `jobsdata.ai. (${new Date().getFullYear()}). ${title}. Retrieved ${today}, from ${url}`,
    bibtex: `@misc{jobsdata_${slug.replace(/-/g, "_")},
  title     = {${title}},
  author    = {jobsdata.ai},
  year      = {${new Date().getFullYear()}},
  url       = {${url}},
  note      = {Based on ${sourceCount} sources. Accessed ${today}}
}`,
  };

  const embedCode = `<iframe src="${url}?embed=1" width="600" height="400" style="border:1px solid #e5e7eb;border-radius:8px;" title="${title}"></iframe>`;

  async function copyToClipboard(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Fallback
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    }
  }

  function shareTwitter() {
    const text = encodeURIComponent(`${shareHeadline} | based on ${sourceCount} sources.`);
    const u = encodeURIComponent(url);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${u}`, "_blank", "noopener");
  }

  function shareLinkedIn() {
    const u = encodeURIComponent(url);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${u}`, "_blank", "noopener");
  }

  const LinkStatusIcon = copied === "link" ? CheckIcon : LinkSimpleIcon;

  return (
    <div className="rounded-xl bg-white/[0.05] dark:bg-white/[0.07] border border-white/[0.1] dark:border-white/[0.12]">
      {/* Header label */}
      <div className="px-5 pt-4 pb-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
          Share this prediction
        </span>
      </div>
      {/* Action buttons row */}
      <div className="flex items-center gap-3 px-5 pb-4 pt-2 flex-wrap">
        <button
          onClick={() => copyToClipboard(url, "link")}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-md font-semibold rounded-lg bg-[var(--accent)] text-white hover:opacity-90 transition-opacity shadow-sm"
        >
          <LinkStatusIcon size={18} aria-hidden="true" />
          {copied === "link" ? "Copied" : "Copy link"}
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

        <div className="w-px h-7 bg-white/[0.12] dark:bg-white/[0.15] mx-1" />

        <button
          onClick={() => { setShowCite(!showCite); setShowEmbed(false); }}
          aria-expanded={showCite}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-md font-medium rounded-lg transition-colors border ${
            showCite
              ? "bg-[var(--accent)]/[0.15] text-[var(--accent)] border-[var(--accent)]/[0.3]"
              : "bg-white/[0.08] dark:bg-white/[0.1] text-[var(--foreground)] hover:bg-white/[0.15] dark:hover:bg-white/[0.18] border-white/[0.06] dark:border-white/[0.1]"
          }`}
        >
          <QuotesIcon size={18} aria-hidden="true" />
          Cite
        </button>

        <button
          onClick={() => { setShowEmbed(!showEmbed); setShowCite(false); }}
          aria-expanded={showEmbed}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-md font-medium rounded-lg transition-colors border ${
            showEmbed
              ? "bg-[var(--accent)]/[0.15] text-[var(--accent)] border-[var(--accent)]/[0.3]"
              : "bg-white/[0.08] dark:bg-white/[0.1] text-[var(--foreground)] hover:bg-white/[0.15] dark:hover:bg-white/[0.18] border-white/[0.06] dark:border-white/[0.1]"
          }`}
        >
          <CodeIcon size={18} aria-hidden="true" />
          Embed
        </button>
      </div>

      {/* Citation panel */}
      {showCite && (
        <div ref={citeRef} className="border-t border-card dark:border-white/[0.08] px-4 py-4">
          <div className="flex items-center gap-2 mb-3">
            {(["plain", "apa", "bibtex"] as CiteFormat[]).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setCiteFormat(fmt)}
                className={`px-2.5 py-1 text-sm font-medium rounded transition-colors ${
                  citeFormat === fmt
                    ? "bg-[var(--accent)] text-white"
                    : "bg-black/[0.04] dark:bg-white/[0.06] text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
              >
                {fmt === "plain" ? "Plain" : fmt === "apa" ? "APA" : "BibTeX"}
              </button>
            ))}
          </div>
          <div>
            <pre className="text-sm leading-relaxed text-[var(--foreground)] bg-black/[0.03] dark:bg-white/[0.03] rounded p-3 overflow-x-auto whitespace-pre-wrap font-mono">
              {citations[citeFormat]}
            </pre>
            <button
              onClick={() => copyToClipboard(citations[citeFormat], "cite")}
              className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium rounded bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
            >
              {copied === "cite" ? <CheckIcon size={16} aria-hidden="true" /> : <CopyIcon size={16} aria-hidden="true" />}
              {copied === "cite" ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}

      {/* Embed panel */}
      {showEmbed && (
        <div className="border-t border-card dark:border-white/[0.08] px-4 py-4">
          <p className="text-sm text-[var(--muted)] mb-2">
            Paste this HTML to embed the chart on your site:
          </p>
          <div>
            <pre className="text-sm leading-relaxed text-[var(--foreground)] bg-black/[0.03] dark:bg-white/[0.03] rounded p-3 overflow-x-auto whitespace-pre-wrap font-mono">
              {embedCode}
            </pre>
            <button
              onClick={() => copyToClipboard(embedCode, "embed")}
              className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium rounded bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
            >
              {copied === "embed" ? <CheckIcon size={16} aria-hidden="true" /> : <CopyIcon size={16} aria-hidden="true" />}
              {copied === "embed" ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
