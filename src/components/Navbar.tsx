"use client";

import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { ListIcon } from "@phosphor-icons/react/dist/ssr/List";
import { XIcon } from "@phosphor-icons/react/dist/ssr/X";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { Suspense, useState, useEffect, useRef, useId } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Compass from "./Compass";
import compass from "./Compass.module.css";
import SearchCombobox from "./SearchCombobox";
import bridge from "@/data/job-onet-codes.json";
import { jobPath, jobTitles, roles, profileName } from "@/lib/job-directory";
import { ChatTrigger } from "./ChatbotBuddy";
import publication from "@/app/HomeEditorial.module.css";

interface NavItem {
  href: string;
  label: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

type NavEntry = NavItem | NavGroup;

function isGroup(entry: NavEntry): entry is NavGroup {
  return "items" in entry;
}

const NAV_ENTRIES: NavEntry[] = [
  { href: "/research", label: "Research" },
  { href: "/predictions", label: "Charts" },
  {
    label: "Your career",
    items: [
      { href: "/jobs", label: "Career outlook" },
      { href: "/scorecard", label: "Tools by job" },
      { href: "/task-visualizer", label: "Compare daily tasks" },
      { href: "/occupation-exposure", label: "Compare job risks" },
      { href: "/assessment", label: "Get an AI action plan" },
      { href: "/assessment/dashboard", label: "My plans" },
    ],
  },
  {
    label: "Explore",
    items: [
      { href: "/growth", label: "Job gains, hiring and new firms" },
      { href: "/map", label: "Jobs and risk map" },
      { href: "/weekly", label: "Weekly report" },
      { href: "/companies", label: "Company reports" },
      { href: "/track-record", label: "Check past forecasts" },
      { href: "/work-in-2046", label: "Work in 2046" },
      { href: "/compare", label: "Compare charts" },
      { href: "/signals", label: "Jobs by industry" },
      { href: "/productivity", label: "AI and productivity" },
      { href: "/task-visualizer/economy", label: "Tasks across the economy" },
      { href: "/model", label: "Test policy choices" },
    ],
  },
  {
    label: "Learn",
    items: [
      { href: "/suggest", label: "Suggest a source" },
      { href: "/data-sources", label: "Sources and updates" },
      { href: "/learn/reading-list", label: "Reading list" },
      { href: "/j-curve", label: "Why gains take time" },
      { href: "/demand-elasticity", label: "How prices affect demand" },
      { href: "/history", label: "How work has changed" },
      { href: "/future", label: "A shorter workweek?" },
      { href: "/methodology", label: "How we use the data" },
    ],
  },
  { href: "/about", label: "About" },
];

const MenuIcon = dynamic(() => import("./MenuIcon"), {
  loading: () => <span className="w-[19px] shrink-0" aria-hidden="true" />,
});

function ChevronDown({ className }: { className?: string }) {
  return <CaretDownIcon aria-hidden="true" size={13} weight="bold" className={className} />;
}

function DesktopDropdown({ group }: { group: NavGroup }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useId();
  const pathname = usePathname();
  const matching = group.items
    .filter(({ href }) => pathname === href || pathname.startsWith(href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const isActive = Boolean(matching);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div
      ref={ref}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={open ? panel : undefined}
        className={`flex items-center gap-1 text-sm font-medium px-2.5 py-2.5 rounded-md transition-colors ${
          isActive
            ? "text-[var(--foreground)]"
            : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-black/[0.03]"
        }`}
      >
        {group.label}
        <ChevronDown
          className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div id={panel} className="absolute top-full right-0 mt-1 w-max max-w-[282px] min-w-[210px] max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain bg-white rounded-lg border border-strong shadow-lg py-1 z-50 dropdown-enter">
          {group.items.map((item, idx) => {
            const itemActive = matching?.href === item.href;
            const isSuggest = item.href === "/suggest";
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={`flex items-center gap-2.5 text-sm font-medium px-4 py-2.5 dropdown-item focus-visible:-outline-offset-4 ${
                  isSuggest
                    ? "text-highlight hover:text-[#e55a4b] hover:bg-black/[0.03]"
                    : itemActive
                      ? "text-[var(--foreground)] bg-black/[0.03]"
                      : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-black/[0.03]"
                }`}
                style={{ animationDelay: `${idx * 30}ms` }}
              >
                <MenuIcon href={item.href} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function RememberJob({ remember }: { remember: (item: NavItem) => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  useEffect(() => {
    const slug = pathname.match(/^\/(?:jobs|scorecard|occupation-exposure)\/([^/]+)$/)?.[1];
    const job = jobTitles.find(j => j.slug === slug);
    const requested = params.get("specialty") ?? "";
    const mapped = Object.hasOwn(bridge, requested) ? bridge[requested as keyof typeof bridge] : undefined;
    const code = pathname.match(/^\/jobs\/role\/(\d{2}-\d{4})$/)?.[1] ?? params.get("role") ?? mapped;
    const role = code ? roles.get(code) : undefined;
    if (role && pathname === "/jobs/" + role.slug) {
      const specialty = role.code === mapped ? requested : undefined;
      remember({ href: jobPath({ ...role, specialty }), label: role.title });
    } else if (job) {
      remember({ href: "/jobs/" + job.slug, label: profileName(job) });
    }
  }, [pathname, params, remember]);
  return null;
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  // Keep the last open job in this tab during client navigation. No browser storage.
  const [lastJob, setLastJob] = useState<NavItem | null>(null);
  const entries = NAV_ENTRIES.map(entry => lastJob && isGroup(entry) && entry.label === "Your job"
    ? {...entry, items:[lastJob, ...entry.items]} : entry);
  const current = (href: string) => pathname === href || pathname.startsWith(href + "/");
  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setMobileExpanded(null);
  }, [pathname]);

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    }
    if (mobileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [mobileOpen]);

  return (
    <nav aria-label="Main navigation" className={"publication-nav sticky top-0 z-50"}>
      <Suspense fallback={null}><RememberJob remember={setLastJob} /></Suspense>
      <div className={"max-w-5xl mx-auto px-4 sm:px-10 md:px-5 lg:px-10 h-12 flex items-center justify-between"}>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex h-12 shrink-0 items-center gap-1 hover:opacity-80 transition-opacity"
            aria-label="jobsdata.ai — home"
          >
            <Compass size={23} introClass={pathname === "/" ? compass.intro : undefined} />
            <Image
              src="/jobsdata-wordmark.svg"
              width={103}
              height={24}
              alt=""
              priority
              unoptimized
            />
          </Link>
          <div className={"hidden lg:block"}>
            <SearchCombobox />
          </div>
        </div>

        {/* Desktop nav */}
        <div className={"hidden items-center gap-0.5 md:flex"}>
          {entries.map((entry) =>
            isGroup(entry) ? (
              <DesktopDropdown key={entry.label} group={entry} />
            ) : (
              <Link
                key={entry.href}
                href={entry.href}
                aria-current={current(entry.href) ? "page" : undefined}
                className={`text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-black/[0.03] px-2.5 py-2.5 rounded-md ${entry.href === "/research" ? publication.navResearch : ""}`}
              >
                {entry.label}
              </Link>
            )
          )}
          <div className="ml-1.5 pl-1.5 border-l border-card">
            <ChatTrigger onClick={() => window.dispatchEvent(new Event("open-chatbot"))} />
          </div>
        </div>

        {/* Mobile: chat + hamburger */}
        <div className={"flex items-center gap-2 md:hidden"} ref={menuRef} onKeyDown={(event) => {
          if (event.key === "Escape" && mobileOpen && !event.defaultPrevented) {
            setMobileOpen(false);
            mobileTrigger.current?.focus();
          }
        }}>
          <ChatTrigger onClick={() => { setMobileOpen(false); window.dispatchEvent(new Event("open-chatbot")); }} />
          <button
            ref={mobileTrigger}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="grid h-11 w-11 -mr-2 shrink-0 place-items-center rounded-md hover:bg-black/[0.04] transition-colors"
            aria-label={mobileOpen ? "Close site menu" : "Open site menu"}
            aria-expanded={mobileOpen}
            aria-controls={mobileOpen ? "mobile-site-navigation" : undefined}
          >
            {mobileOpen
              ? <XIcon aria-hidden="true" size={21} weight="bold" />
              : <ListIcon aria-hidden="true" size={23} weight="bold" />}
          </button>

          {/* Mobile dropdown */}
          {mobileOpen && (
            <div id="mobile-site-navigation" className="absolute top-12 right-4 left-4 max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain bg-white rounded-lg border border-strong shadow-lg py-2 dropdown-enter">
              <div className="px-3 py-2 border-b border-divider">
                <SearchCombobox mobile onNavigate={() => setMobileOpen(false)} />
              </div>
              {entries.map((entry) =>
                isGroup(entry) ? (
                  <div key={entry.label}>
                    <button
                      onClick={() =>
                        setMobileExpanded((prev) =>
                          prev === entry.label ? null : entry.label
                        )
                      }
                      aria-expanded={mobileExpanded === entry.label}
                      className="flex items-center justify-between w-full text-base font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-black/[0.03] px-4 py-3"
                    >
                      {entry.label}
                      <ChevronDown
                        className={`transition-transform duration-150 ${
                          mobileExpanded === entry.label ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {mobileExpanded === entry.label && (
                      <div className="bg-black/[0.02]">
                        {entry.items.map((item) => {
                          const isSuggest = item.href === "/suggest";
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              aria-current={pathname === item.href ? "page" : undefined}
                              onClick={() => setMobileOpen(false)}
                              className={`flex min-h-11 items-center gap-2.5 text-base font-medium pl-7 pr-4 py-2 ${
                                isSuggest
                                  ? "text-highlight hover:text-[#e55a4b] hover:bg-black/[0.03]"
                                  : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-black/[0.03]"
                              }`}
                            >
                              <MenuIcon href={item.href} />
                              <span>{item.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={entry.href}
                    href={entry.href}
                    aria-current={current(entry.href) ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 text-base font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-black/[0.03] px-4 py-3"
                  >
                    <MenuIcon href={entry.href} />
                    {entry.label}
                  </Link>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
