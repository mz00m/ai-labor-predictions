"use client";

import { useState, useEffect, useRef, useId } from "react";
import { EvidenceTier } from "@/lib/types";
import { TIER_CONFIGS } from "@/lib/evidence-tiers";

interface EvidenceFilterProps {
  selectedTiers: EvidenceTier[];
  onChange: (tiers: EvidenceTier[]) => void;
  tierCounts?: Record<number, number>;
  /** Makes the bar stick below the navbar when scrolled past */
  sticky?: boolean;
}

export default function EvidenceFilter({
  selectedTiers,
  onChange,
  tierCounts,
  sticky = false,
}: EvidenceFilterProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobilePanel = useId();

  useEffect(() => {
    if (!sticky || !sentinelRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsStuck(!entry.isIntersecting),
      { threshold: 0, rootMargin: "-50px 0px 0px 0px" }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [sticky]);

  const handleToggle = (tier: EvidenceTier) => {
    if (selectedTiers.includes(tier)) {
      if (selectedTiers.length === 1) return;
      onChange(selectedTiers.filter((t) => t !== tier));
    } else {
      onChange([...selectedTiers, tier].sort((a, b) => a - b));
    }
  };

  const selectAll = () => onChange([1, 2, 3, 4] as EvidenceTier[]);
  const selectResearchOnly = () => onChange([1] as EvidenceTier[]);

  const allSelected = selectedTiers.length === 4;
  const researchOnly = selectedTiers.length === 1 && selectedTiers[0] === 1;

  return (
    <>
      {sticky && <div ref={sentinelRef} className="hidden h-0 w-0 sm:block" aria-hidden />}
      <div className="border-y border-card py-1 sm:hidden">
        <button
          type="button"
          className="flex min-h-11 w-full items-center justify-between gap-2 text-left text-sm font-semibold text-[var(--foreground)]"
          aria-expanded={mobileOpen}
          aria-controls={mobilePanel}
          onClick={() => setMobileOpen((open) => !open)}
        >
          Evidence filters
          <span className="text-xs font-medium text-[var(--muted)]">
            {allSelected ? "All sources" : researchOnly ? "Research only" : `${selectedTiers.length} of 4 tiers`}{" "}
            <span aria-hidden="true">{mobileOpen ? "−" : "+"}</span>
          </span>
        </button>
        <div id={mobilePanel} hidden={!mobileOpen} className="pb-2">
          <div role="group" aria-label="Evidence tiers" className="grid grid-cols-1 gap-1">
            {TIER_CONFIGS.map((config) => {
              const selected = selectedTiers.includes(config.tier);
              const locked = selected && selectedTiers.length === 1;
              return <button key={config.tier} type="button" aria-pressed={selected} aria-disabled={locked}
                onClick={() => handleToggle(config.tier)}
                className="flex min-h-11 items-center gap-2 rounded-md bg-[var(--publication-paper)] px-3 text-left text-sm text-[var(--foreground)]">
                <span aria-hidden="true" className="w-4 shrink-0 text-center">{selected ? "✓" : "○"}</span>
                <span>{config.label}</span>
                {tierCounts?.[config.tier] != null && <span className="ml-auto text-xs text-[var(--muted)]">{tierCounts[config.tier]}</span>}
              </button>;
            })}
          </div>
          <div className="flex flex-wrap gap-x-4">
            <button type="button" aria-pressed={researchOnly} onClick={selectResearchOnly} className="min-h-11 text-sm font-semibold text-accent-text">Research only</button>
            <button type="button" aria-pressed={allSelected} onClick={selectAll} className="min-h-11 text-sm font-semibold text-accent-text">Reset to all</button>
          </div>
        </div>
      </div>
      <div
        className={`hidden transition-all duration-200 sm:block ${
          sticky
            ? `sticky top-[49px] z-40 -mx-6 sm:-mx-10 px-6 sm:px-10 ${
                isStuck
                  ? "bg-white/95 backdrop-blur-sm border-b border-card py-1.5"
                  : "rounded-xl bg-gradient-to-r from-transparent via-black/[0.02] to-transparent dark:via-white/[0.03] px-4 py-3"
              }`
            : "rounded-xl bg-gradient-to-r from-transparent via-black/[0.02] to-transparent dark:via-white/[0.03] px-4 py-3"
        }`}
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div role="group" aria-label="Filter by evidence tier" className="flex items-center gap-0">
            <h3
              className={`font-bold uppercase tracking-widest text-[var(--muted)] mr-3 transition-all duration-200 ${
                isStuck ? "text-[0px] w-0 mr-0 opacity-0 overflow-hidden" : "text-sm"
              }`}
            >
              Filter by evidence tiers
            </h3>
            {TIER_CONFIGS.map((config, i) => {
              const checked = selectedTiers.includes(config.tier);
              const count = tierCounts?.[config.tier];
              return (
                <TierButton
                  key={config.tier}
                  config={config}
                  checked={checked}
                  count={count}
                  isLast={i === TIER_CONFIGS.length - 1}
                  compact={isStuck}
                  onClick={() => handleToggle(config.tier)}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={selectResearchOnly}
              className={`font-semibold cursor-pointer transition-colors duration-150 ${
                isStuck ? "text-xs" : "text-sm"
              } ${
                researchOnly
                  ? "text-[var(--accent)] underline underline-offset-4"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              Research only
            </button>
            {isStuck && <span className="text-black/[0.1]">|</span>}
            <button
              onClick={selectAll}
              className={`font-semibold cursor-pointer transition-colors duration-150 ${
                isStuck ? "text-xs" : "text-sm"
              } ${
                allSelected
                  ? "text-[var(--accent)] underline underline-offset-4"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {isStuck ? "All" : "All tiers"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function TierButton({
  config,
  checked,
  count,
  isLast,
  compact,
  onClick,
}: {
  config: (typeof TIER_CONFIGS)[number];
  checked: boolean;
  count?: number;
  isLast: boolean;
  compact: boolean;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  const label = compact ? config.shortLabel : config.label;

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        onClick={onClick}
        aria-pressed={checked}
        aria-label={`${config.label}: ${checked ? "selected" : "not selected"}`}
        className={`btn-press relative inline-flex items-center gap-1.5 text-sm font-medium cursor-pointer transition-all duration-200 ${
          compact ? "px-3 sm:px-4 py-2.5" : "px-3 py-1.5"
        } ${
          !isLast && !compact ? "border-r border-[var(--border)]" : ""
        } ${
          checked
            ? "text-[var(--foreground)]"
            : "opacity-40 hover:opacity-70 text-[var(--muted)]"
        } hover:bg-[var(--border)]/30`}
      >
        <span
          className={`tier-dot-interactive inline-block rounded-full flex-shrink-0 transition-all duration-200 ${
            compact ? "w-1.5 h-1.5" : "w-2 h-2"
          }`}
          style={{ backgroundColor: config.color }}
        />
        <span className={compact ? "hidden sm:inline" : ""}>{label}</span>
        {compact && checked && (
          <span
            className="absolute bottom-0 left-3 right-3 sm:left-4 sm:right-4 h-[2px] rounded-full"
            style={{ backgroundColor: config.color }}
          />
        )}
      </button>

      {hovered && !compact && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 z-50 w-72 rounded-lg bg-[#1a1a2e] border border-[#2a2a3e] shadow-xl px-4 py-3 pointer-events-none">
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: config.color }}
            />
            <span className="text-base font-semibold text-white">
              {config.label}
            </span>
          </div>
          <p className="text-xs text-[#a0a0b8] mb-2 leading-relaxed">
            {config.description}
          </p>
          <ul className="space-y-0.5 mb-2">
            {config.includes.map((item) => (
              <li
                key={item}
                className="text-xs text-[#8a8aa0] leading-relaxed pl-2.5 relative before:content-[''] before:absolute before:left-0 before:top-[7px] before:w-1 before:h-1 before:rounded-full before:bg-[#4a4a5e]"
              >
                {item}
              </li>
            ))}
          </ul>
          {count != null && (
            <div className="text-xs text-[#6a6a80] pt-1.5 border-t border-[#2a2a3e]">
              {count} source{count !== 1 ? "s" : ""} on site
            </div>
          )}
        </div>
      )}
    </span>
  );
}
