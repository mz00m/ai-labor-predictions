"use client";

import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { useState, useMemo, useRef, useEffect } from "react";
import { findJobs } from "@/lib/job-search";
import { useRouter } from "next/navigation";

interface Occupation {
  slug: string;
  title: string;
  category: string;
  exposure: number;
  match: "occupation" | "category" | null;
}

interface ScorecardSearchProps {
  occupations: Occupation[];
}

function formatCategory(cat: string): string {
  return cat
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function ScorecardSearch({
  occupations,
}: ScorecardSearchProps) {
  const directCount = occupations.filter(o => o.match === "occupation").length;
  const groupCount = occupations.filter(o => o.match === "category").length;
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const available = new Map(occupations.map(o=>[o.slug, o]));
    return findJobs(query, 8).map(job => available.get(job.slug) ?? { ...job, exposure: null, match: null });
  }, [query, occupations]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [results]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current && isOpen) {
      const items = listRef.current.querySelectorAll("[data-result]");
      items[selectedIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex, isOpen]);

  function navigate({ slug, exposure }: { slug: string; exposure: number | null }) {
    router.push(`/${exposure === null ? "jobs" : "scorecard"}/${slug}`);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (!results.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsOpen(true);
      setSelectedIndex((i) => isOpen ? Math.min(i + 1, results.length - 1) : 0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && isOpen) {
      e.preventDefault();
      const selected = results[selectedIndex];
      if (selected) navigate(selected);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <a
            href="/"
            className="text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors no-underline"
          >
            jobsdata.ai
          </a>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24">
        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="publication-title mb-3">
            Which parts of your job could AI change?
          </h1>
          <p className="mt-3 flex flex-wrap justify-center gap-x-2 text-sm leading-relaxed text-gray-700 tabular-nums">
            <span>{occupations.length} jobs</span>
            <span>· {directCount} with job-specific tools</span>
            <span>· {groupCount} with broader examples only</span>
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <div className="relative">
            <MagnifyingGlassIcon
              aria-hidden="true"
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-label="Search occupations"
              aria-autocomplete="list"
              aria-expanded={isOpen && results.length > 0}
              aria-controls={isOpen && results.length > 0 ? "scorecard-options" : undefined}
              aria-activedescendant={isOpen && results[selectedIndex] ? `scorecard-option-${results[selectedIndex].slug}` : undefined}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              onBlur={() => setTimeout(() => setIsOpen(false), 200)}
              onKeyDown={handleKeyDown}
              placeholder="Try nurse or software developer"
              className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 bg-white text-gray-900 text-lg placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#5C61F6] focus:border-transparent shadow-sm"
              autoComplete="off"
            />
          </div>

          {/* Results dropdown */}
          {isOpen && results.length > 0 && (
            <div
              ref={listRef}
              id="scorecard-options"
              role="listbox"
              aria-label="Matching occupations"
              className="absolute z-10 w-full mt-2 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden max-h-96 overflow-y-auto"
            >
              {results.map((occ, i) => (
                <button
                  key={occ.slug}
                  data-result
                  id={`scorecard-option-${occ.slug}`}
                  role="option"
                  tabIndex={-1}
                  aria-selected={i === selectedIndex}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => navigate(occ)}
                  onMouseEnter={() => setSelectedIndex(i)}
                  className={`w-full px-4 py-3 flex items-center justify-between text-left transition-colors ${
                    i === selectedIndex ? "bg-gray-50" : "hover:bg-gray-50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-medium text-gray-900">
                      {occ.title}
                    </div>
                    <div className="text-xs text-gray-600">
                      {formatCategory(occ.category)}
                      {occ.exposure !== null && (
                        <> · {occ.match === "occupation" ? "Tools for this job" : occ.match === "category" ? "Job group examples only" : "No tools listed"}</>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 ml-4 flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-900 tabular-nums">
                      {occ.exposure === null ? <>Job guide <ArrowRightIcon size={14} weight="bold" aria-hidden="true" className="inline-block align-[-0.12em]" /></> : "Exposure " + occ.exposure + "/10"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Empty state */}
          {isOpen && query.trim() && results.length === 0 && (
            <div className="absolute z-10 w-full mt-2 rounded-xl border border-gray-200 bg-white shadow-lg p-6 text-center">
              <p className="text-gray-500 text-sm">
                No occupations match &ldquo;{query}&rdquo;
              </p>
              <p className="text-gray-400 text-xs mt-1">
                Try a broader term like &ldquo;nurse&rdquo; or
                &ldquo;accountant&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Popular occupations */}
        <div className="mt-12">
          <h2 className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-4">
            Popular searches
          </h2>
          <div className="flex flex-wrap gap-2">
            {[
              "software-developers",
              "accountants-and-auditors",
              "registered-nurses",
              "lawyers",
              "graphic-designers",
              "financial-analysts",
              "kindergarten-and-elementary-school-teachers",
              "customer-service-representatives",
            ].map((slug) => {
              const occ = occupations.find((o) => o.slug === slug);
              if (!occ) return null;
              return (
                <a
                  key={slug}
                  href={`/scorecard/${slug}`}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-gray-200 text-sm text-gray-700 hover:border-[#5C61F6] hover:text-[#5C61F6] transition-colors no-underline"
                >
                  <span>{occ.title}</span>
                  <span className="text-xs font-bold text-gray-400 tabular-nums">
                    {occ.exposure}/10
                  </span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Bottom note */}
        <div className="mt-16 text-center">
          <p className="text-xs text-gray-400">
            A higher score means AI could help with more of the work. The score can’t predict layoffs.
            <a
              href="/about"
              className="text-[#5C61F6] hover:underline no-underline"
            >
              Methodology
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
