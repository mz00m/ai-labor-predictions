"use client";

import Link from "next/link";
import { useState, useEffect, useRef, useId } from "react";
import { usePathname } from "next/navigation";
import SearchCombobox from "./SearchCombobox";
import { jobTitles } from "@/lib/job-search";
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
    label: "Your job",
    items: [
      { href: "/jobs", label: "Find your job" },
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
      { href: "/map", label: "Job risk map" },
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

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 4L5 6.5L7.5 4" />
    </svg>
  );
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
        <div id={panel} className="absolute top-full right-0 mt-1 w-max max-w-[240px] min-w-[160px] bg-white rounded-lg border border-strong shadow-lg py-1 z-50 dropdown-enter">
          {group.items.map((item, idx) => {
            const itemActive = matching?.href === item.href;
            const isSuggest = item.href === "/suggest";
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={`block text-sm font-medium px-4 py-2 dropdown-item ${
                  isSuggest
                    ? "text-highlight hover:text-[#e55a4b] hover:bg-black/[0.03]"
                    : itemActive
                      ? "text-[var(--foreground)] bg-black/[0.03]"
                      : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-black/[0.03]"
                }`}
                style={{ animationDelay: `${idx * 30}ms` }}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  // Keep the last open job in this tab during client navigation. No browser storage.
  const [lastJob, setLastJob] = useState<NavItem | null>(null);
  useEffect(() => {
    const slug = pathname.match(/^\/(?:jobs|scorecard|occupation-exposure)\/([^/]+)$/)?.[1];
    const job = jobTitles.find(j => j.slug === slug);
    if (job) setLastJob({href:"/jobs/"+job.slug,label:job.title});
  },[pathname]);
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
      <div className={"max-w-5xl mx-auto px-4 sm:px-10 h-12 flex items-center justify-between"}>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center py-3 hover:opacity-80 transition-opacity"
            aria-label="jobsdata.ai — home"
          >
            <svg
              width="116"
              height="19"
              viewBox="36 72 400 60"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="shrink-0"
              aria-hidden="true"
            >
              {/* Bar chart icon */}
              <rect x="74" y="83" width="10" height="46" fill="#F66B5C" />
              <rect x="44" y="103" width="10" height="26" fill="#5C61F6" />
              <rect x="59" y="93" width="10" height="36" fill="#5C61F6" />
              <rect x="74" y="83" width="5" height="5" fill="white" fillOpacity="0.69" />
              <rect x="79" y="78" width="5" height="5" fill="#F66B5C" fillOpacity="0.28" />
              <rect x="59" y="98" width="5" height="5" fill="white" fillOpacity="0.69" />
              <path d="M74 93.5H79V98.5H74V93.5Z" fill="white" fillOpacity="0.75" />
              <rect x="79" y="88" width="5" height="5" fill="white" fillOpacity="0.69" />
              <rect x="64" y="93" width="5" height="5" fill="white" fillOpacity="0.69" />
              {/* "jobsdata." in black */}
              <path d="M88.72 133.16C88.2933 133.16 87.9307 133.011 87.632 132.712C87.3333 132.413 87.184 132.051 87.184 131.624V127.912C87.184 127.485 87.3333 127.123 87.632 126.824C87.9307 126.525 88.2933 126.376 88.72 126.376H90.384C91.7067 126.376 92.688 126.141 93.328 125.672C93.968 125.203 94.3947 124.541 94.608 123.688C94.8213 122.877 94.928 121.96 94.928 120.936V89.256C94.928 88.8293 95.0773 88.4667 95.376 88.168C95.6747 87.8693 96.0373 87.72 96.464 87.72H102.032C102.459 87.72 102.821 87.8693 103.12 88.168C103.419 88.4667 103.568 88.8293 103.568 89.256V121.064C103.568 123.581 103.099 125.736 102.16 127.528C101.264 129.32 99.8987 130.707 98.064 131.688C96.272 132.669 93.968 133.16 91.152 133.16H88.72ZM96.208 82.216C95.7387 82.216 95.3547 82.088 95.056 81.832C94.7573 81.5333 94.608 81.1493 94.608 80.68V76.072C94.608 75.6453 94.7573 75.2827 95.056 74.984C95.3547 74.6853 95.7387 74.536 96.208 74.536H102.224C102.693 74.536 103.077 74.6853 103.376 74.984C103.675 75.2827 103.824 75.6453 103.824 76.072V80.68C103.824 81.1493 103.675 81.5333 103.376 81.832C103.077 82.088 102.693 82.216 102.224 82.216H96.208ZM126.819 121.64C123.406 121.64 120.526 121.043 118.179 119.848C115.875 118.653 114.104 116.968 112.867 114.792C111.672 112.616 110.99 110.077 110.819 107.176C110.776 106.408 110.755 105.469 110.755 104.36C110.755 103.251 110.776 102.312 110.819 101.544C110.99 98.6 111.694 96.0613 112.931 93.928C114.211 91.752 116.003 90.0667 118.307 88.872C120.654 87.6773 123.491 87.08 126.819 87.08C130.147 87.08 132.963 87.6773 135.267 88.872C137.614 90.0667 139.406 91.752 140.643 93.928C141.923 96.0613 142.648 98.6 142.819 101.544C142.862 102.312 142.883 103.251 142.883 104.36C142.883 105.469 142.862 106.408 142.819 107.176C142.648 110.077 141.944 112.616 140.707 114.792C139.512 116.968 137.742 118.653 135.395 119.848C133.091 121.043 130.232 121.64 126.819 121.64ZM126.819 115.304C129.08 115.304 130.83 114.6 132.067 113.192C133.304 111.741 133.987 109.629 134.115 106.856C134.158 106.216 134.179 105.384 134.179 104.36C134.179 103.336 134.158 102.504 134.115 101.864C133.987 99.1333 133.304 97.0427 132.067 95.592C130.83 94.1413 129.08 93.416 126.819 93.416C124.558 93.416 122.808 94.1413 121.571 95.592C120.334 97.0427 119.651 99.1333 119.523 101.864C119.48 102.504 119.459 103.336 119.459 104.36C119.459 105.384 119.48 106.216 119.523 106.856C119.651 109.629 120.334 111.741 121.571 113.192C122.808 114.6 124.558 115.304 126.819 115.304ZM168.406 121.64C165.931 121.64 163.862 121.213 162.198 120.36C160.577 119.507 159.233 118.419 158.166 117.096V119.464C158.166 119.891 158.017 120.253 157.718 120.552C157.462 120.851 157.099 121 156.63 121H151.574C151.147 121 150.785 120.851 150.486 120.552C150.187 120.253 150.038 119.891 150.038 119.464V77.096C150.038 76.6693 150.187 76.3067 150.486 76.008C150.785 75.7093 151.147 75.56 151.574 75.56H157.014C157.483 75.56 157.846 75.7093 158.102 76.008C158.401 76.3067 158.55 76.6693 158.55 77.096V91.304C159.617 90.0667 160.939 89.064 162.518 88.296C164.139 87.4853 166.102 87.08 168.406 87.08C170.667 87.08 172.63 87.464 174.294 88.232C175.958 89 177.345 90.088 178.454 91.496C179.606 92.8613 180.481 94.4613 181.078 96.296C181.675 98.1307 181.995 100.115 182.038 102.248C182.081 103.016 182.102 103.72 182.102 104.36C182.102 104.957 182.081 105.64 182.038 106.408C181.953 108.627 181.611 110.675 181.014 112.552C180.417 114.387 179.563 115.987 178.454 117.352C177.345 118.717 175.958 119.784 174.294 120.552C172.63 121.277 170.667 121.64 168.406 121.64ZM166.038 114.792C167.873 114.792 169.302 114.408 170.326 113.64C171.35 112.829 172.075 111.784 172.502 110.504C172.971 109.224 173.249 107.816 173.334 106.28C173.419 105 173.419 103.72 173.334 102.44C173.249 100.904 172.971 99.496 172.502 98.216C172.075 96.936 171.35 95.912 170.326 95.144C169.302 94.3333 167.873 93.928 166.038 93.928C164.331 93.928 162.945 94.312 161.878 95.08C160.811 95.848 160.001 96.8293 159.446 98.024C158.891 99.176 158.593 100.392 158.55 101.672C158.507 102.44 158.486 103.272 158.486 104.168C158.486 105.021 158.507 105.832 158.55 106.6C158.635 107.923 158.913 109.224 159.382 110.504C159.894 111.741 160.683 112.765 161.75 113.576C162.859 114.387 164.289 114.792 166.038 114.792ZM201.832 121.64C199.272 121.64 197.075 121.341 195.24 120.744C193.448 120.147 191.976 119.4 190.824 118.504C189.672 117.608 188.819 116.712 188.264 115.816C187.709 114.92 187.411 114.173 187.368 113.576C187.325 113.107 187.453 112.744 187.752 112.488C188.093 112.189 188.456 112.04 188.84 112.04H193.896C194.067 112.04 194.216 112.061 194.344 112.104C194.472 112.147 194.643 112.275 194.856 112.488C195.411 112.957 195.987 113.448 196.584 113.96C197.224 114.472 197.971 114.92 198.824 115.304C199.677 115.645 200.744 115.816 202.024 115.816C203.688 115.816 205.075 115.496 206.184 114.856C207.336 114.173 207.912 113.213 207.912 111.976C207.912 111.08 207.656 110.355 207.144 109.8C206.675 109.245 205.779 108.755 204.456 108.328C203.133 107.859 201.256 107.368 198.824 106.856C196.435 106.301 194.451 105.597 192.872 104.744C191.293 103.891 190.12 102.824 189.352 101.544C188.584 100.264 188.2 98.7707 188.2 97.064C188.2 95.4 188.691 93.8213 189.672 92.328C190.696 90.792 192.189 89.5333 194.152 88.552C196.157 87.5707 198.632 87.08 201.576 87.08C203.88 87.08 205.885 87.3787 207.592 87.976C209.299 88.5307 210.707 89.2347 211.816 90.088C212.968 90.9413 213.843 91.816 214.44 92.712C215.037 93.5653 215.357 94.312 215.4 94.952C215.443 95.4213 215.315 95.8053 215.016 96.104C214.717 96.36 214.376 96.488 213.992 96.488H209.256C209.043 96.488 208.851 96.4453 208.68 96.36C208.509 96.2747 208.339 96.168 208.168 96.04C207.699 95.6133 207.187 95.1653 206.632 94.696C206.077 94.2267 205.395 93.8213 204.584 93.48C203.816 93.096 202.792 92.904 201.512 92.904C199.891 92.904 198.653 93.2667 197.8 93.992C196.947 94.6747 196.52 95.5493 196.52 96.616C196.52 97.3413 196.712 97.9813 197.096 98.536C197.523 99.048 198.355 99.5387 199.592 100.008C200.829 100.477 202.707 100.968 205.224 101.48C208.083 101.992 210.344 102.76 212.008 103.784C213.715 104.765 214.909 105.917 215.592 107.24C216.317 108.52 216.68 109.949 216.68 111.528C216.68 113.448 216.104 115.176 214.952 116.712C213.843 118.248 212.179 119.464 209.96 120.36C207.784 121.213 205.075 121.64 201.832 121.64ZM235.639 121.64C233.42 121.64 231.457 121.277 229.751 120.552C228.087 119.784 226.7 118.717 225.591 117.352C224.481 115.987 223.628 114.387 223.031 112.552C222.433 110.675 222.092 108.627 222.007 106.408C221.964 105.64 221.943 104.957 221.943 104.36C221.943 103.72 221.964 103.016 222.007 102.248C222.092 100.115 222.412 98.1307 222.967 96.296C223.564 94.4613 224.417 92.8613 225.527 91.496C226.679 90.088 228.087 89 229.751 88.232C231.457 87.464 233.42 87.08 235.639 87.08C237.943 87.08 239.884 87.4853 241.463 88.296C243.084 89.064 244.428 90.0667 245.495 91.304V77.096C245.495 76.6693 245.623 76.3067 245.879 76.008C246.177 75.7093 246.561 75.56 247.031 75.56H252.471C252.897 75.56 253.26 75.7093 253.559 76.008C253.857 76.3067 254.007 76.6693 254.007 77.096V119.464C254.007 119.891 253.857 120.253 253.559 120.552C253.26 120.851 252.897 121 252.471 121H247.415C246.945 121 246.561 120.851 246.263 120.552C246.007 120.253 245.879 119.891 245.879 119.464V117.096C244.812 118.419 243.447 119.507 241.783 120.36C240.161 121.213 238.113 121.64 235.639 121.64ZM238.007 114.792C239.799 114.792 241.228 114.387 242.295 113.576C243.361 112.765 244.151 111.741 244.663 110.504C245.175 109.224 245.452 107.923 245.495 106.6C245.537 105.832 245.559 105.021 245.559 104.168C245.559 103.272 245.537 102.44 245.495 101.672C245.452 100.392 245.153 99.176 244.599 98.024C244.044 96.8293 243.233 95.848 242.167 95.08C241.1 94.312 239.713 93.928 238.007 93.928C236.215 93.928 234.785 94.3333 233.719 95.144C232.695 95.912 231.948 96.936 231.479 98.216C231.009 99.496 230.732 100.904 230.647 102.44C230.604 103.72 230.604 105 230.647 106.28C230.732 107.816 231.009 109.224 231.479 110.504C231.948 111.784 232.695 112.829 233.719 113.64C234.785 114.408 236.215 114.792 238.007 114.792ZM272.201 121.64C269.982 121.64 267.977 121.213 266.185 120.36C264.393 119.464 262.963 118.291 261.897 116.84C260.873 115.347 260.361 113.683 260.361 111.848C260.361 108.861 261.555 106.493 263.945 104.744C266.377 102.952 269.577 101.757 273.545 101.16L282.313 99.88V98.536C282.313 96.744 281.865 95.3573 280.969 94.376C280.073 93.3947 278.537 92.904 276.361 92.904C274.825 92.904 273.566 93.224 272.585 93.864C271.646 94.4613 270.942 95.272 270.473 96.296C270.131 96.8507 269.641 97.128 269.001 97.128H263.945C263.475 97.128 263.113 97 262.857 96.744C262.643 96.488 262.536 96.1467 262.536 95.72C262.579 95.0373 262.857 94.2053 263.369 93.224C263.881 92.2427 264.691 91.304 265.801 90.408C266.91 89.4693 268.339 88.68 270.089 88.04C271.838 87.4 273.95 87.08 276.425 87.08C279.113 87.08 281.374 87.4213 283.209 88.104C285.086 88.744 286.579 89.6187 287.689 90.728C288.798 91.8373 289.609 93.1387 290.121 94.632C290.633 96.1253 290.889 97.704 290.889 99.368V119.464C290.889 119.891 290.739 120.253 290.441 120.552C290.142 120.851 289.779 121 289.353 121H284.169C283.699 121 283.315 120.851 283.017 120.552C282.761 120.253 282.633 119.891 282.633 119.464V116.968C282.078 117.779 281.331 118.547 280.393 119.272C279.454 119.955 278.302 120.531 276.937 121C275.614 121.427 274.035 121.64 272.201 121.64ZM274.377 115.56C275.87 115.56 277.214 115.24 278.409 114.6C279.646 113.96 280.606 112.979 281.289 111.656C282.014 110.291 282.377 108.584 282.377 106.536V105.192L275.977 106.216C273.459 106.6 271.582 107.219 270.345 108.072C269.107 108.925 268.489 109.971 268.489 111.208C268.489 112.147 268.766 112.957 269.321 113.64C269.918 114.28 270.665 114.771 271.561 115.112C272.457 115.411 273.395 115.56 274.377 115.56ZM313.827 121C311.267 121 309.112 120.552 307.363 119.656C305.613 118.76 304.312 117.437 303.459 115.688C302.605 113.896 302.179 111.677 302.179 109.032V94.504H297.123C296.696 94.504 296.333 94.3547 296.035 94.056C295.736 93.7573 295.587 93.3947 295.587 92.968V89.256C295.587 88.8293 295.736 88.4667 296.035 88.168C296.333 87.8693 296.696 87.72 297.123 87.72H302.179V77.096C302.179 76.6693 302.307 76.3067 302.562 76.008C302.861 75.7093 303.245 75.56 303.715 75.56H308.899C309.325 75.56 309.688 75.7093 309.987 76.008C310.285 76.3067 310.435 76.6693 310.435 77.096V87.72H318.435C318.861 87.72 319.224 87.8693 319.523 88.168C319.821 88.4667 319.971 88.8293 319.971 89.256V92.968C319.971 93.3947 319.821 93.7573 319.523 94.056C319.224 94.3547 318.861 94.504 318.435 94.504H310.435V108.392C310.435 110.141 310.733 111.507 311.331 112.488C311.971 113.469 313.059 113.96 314.595 113.96H319.011C319.437 113.96 319.8 114.109 320.099 114.408C320.397 114.707 320.547 115.069 320.547 115.496V119.464C320.547 119.891 320.397 120.253 320.099 120.552C319.8 120.851 319.437 121 319.011 121H313.827ZM335.888 121.64C333.669 121.64 331.664 121.213 329.872 120.36C328.08 119.464 326.651 118.291 325.584 116.84C324.56 115.347 324.048 113.683 324.048 111.848C324.048 108.861 325.243 106.493 327.632 104.744C330.064 102.952 333.264 101.757 337.232 101.16L346 99.88V98.536C346 96.744 345.552 95.3573 344.656 94.376C343.76 93.3947 342.224 92.904 340.048 92.904C338.512 92.904 337.253 93.224 336.272 93.864C335.333 94.4613 334.629 95.272 334.16 96.296C333.819 96.8507 333.328 97.128 332.688 97.128H327.632C327.163 97.128 326.8 97 326.544 96.744C326.331 96.488 326.224 96.1467 326.224 95.72C326.267 95.0373 326.544 94.2053 327.056 93.224C327.568 92.2427 328.379 91.304 329.488 90.408C330.597 89.4693 332.027 88.68 333.776 88.04C335.525 87.4 337.637 87.08 340.112 87.08C342.8 87.08 345.061 87.4213 346.896 88.104C348.773 88.744 350.267 89.6187 351.376 90.728C352.485 91.8373 353.296 93.1387 353.808 94.632C354.32 96.1253 354.576 97.704 354.576 99.368V119.464C354.576 119.891 354.427 120.253 354.128 120.552C353.829 120.851 353.467 121 353.04 121H347.856C347.387 121 347.003 120.851 346.704 120.552C346.448 120.253 346.32 119.891 346.32 119.464V116.968C345.765 117.779 345.019 118.547 344.08 119.272C343.141 119.955 341.989 120.531 340.624 121C339.301 121.427 337.723 121.64 335.888 121.64ZM338.064 115.56C339.557 115.56 340.901 115.24 342.096 114.6C343.333 113.96 344.293 112.979 344.976 111.656C345.701 110.291 346.064 108.584 346.064 106.536V105.192L339.664 106.216C337.147 106.6 335.269 107.219 334.032 108.072C332.795 108.925 332.176 109.971 332.176 111.208C332.176 112.147 332.453 112.957 333.008 113.64C333.605 114.28 334.352 114.771 335.248 115.112C336.144 115.411 337.083 115.56 338.064 115.56ZM363.939 121C363.512 121 363.149 120.851 362.851 120.552C362.552 120.253 362.403 119.891 362.403 119.464V113.128C362.403 112.659 362.552 112.275 362.851 111.976C363.149 111.677 363.512 111.528 363.939 111.528H370.339C370.765 111.528 371.128 111.677 371.427 111.976C371.725 112.275 371.875 112.659 371.875 113.128V119.464C371.875 119.891 371.725 120.253 371.427 120.552C371.128 120.851 370.765 121 370.339 121H363.939Z" fill="black" />
              {/* "ai" in coral */}
              <path d="M389.576 121.64C387.357 121.64 385.352 121.213 383.56 120.36C381.768 119.464 380.338 118.291 379.272 116.84C378.248 115.347 377.736 113.683 377.736 111.848C377.736 108.861 378.93 106.493 381.32 104.744C383.752 102.952 386.952 101.757 390.92 101.16L399.688 99.88V98.536C399.688 96.744 399.24 95.3573 398.344 94.376C397.448 93.3947 395.912 92.904 393.736 92.904C392.2 92.904 390.941 93.224 389.96 93.864C389.021 94.4613 388.317 95.272 387.848 96.296C387.506 96.8507 387.016 97.128 386.376 97.128H381.32C380.85 97.128 380.488 97 380.232 96.744C380.018 96.488 379.911 96.1467 379.911 95.72C379.954 95.0373 380.232 94.2053 380.744 93.224C381.256 92.2427 382.066 91.304 383.176 90.408C384.285 89.4693 385.714 88.68 387.464 88.04C389.213 87.4 391.325 87.08 393.8 87.08C396.488 87.08 398.749 87.4213 400.584 88.104C402.461 88.744 403.954 89.6187 405.064 90.728C406.173 91.8373 406.984 93.1387 407.496 94.632C408.008 96.1253 408.264 97.704 408.264 99.368V119.464C408.264 119.891 408.114 120.253 407.816 120.552C407.517 120.851 407.154 121 406.728 121H401.544C401.074 121 400.69 120.851 400.392 120.552C400.136 120.253 400.008 119.891 400.008 119.464V116.968C399.453 117.779 398.706 118.547 397.768 119.272C396.829 119.955 395.677 120.531 394.312 121C392.989 121.427 391.41 121.64 389.576 121.64ZM391.752 115.56C393.245 115.56 394.589 115.24 395.784 114.6C397.021 113.96 397.981 112.979 398.664 111.656C399.389 110.291 399.752 108.584 399.752 106.536V105.192L393.352 106.216C390.834 106.6 388.957 107.219 387.72 108.072C386.482 108.925 385.864 109.971 385.864 111.208C385.864 112.147 386.141 112.957 386.696 113.64C387.293 114.28 388.04 114.771 388.936 115.112C389.832 115.411 390.77 115.56 391.752 115.56ZM418.01 121C417.583 121 417.221 120.851 416.922 120.552C416.623 120.253 416.474 119.891 416.474 119.464V89.256C416.474 88.8293 416.623 88.4667 416.922 88.168C417.221 87.8693 417.583 87.72 418.01 87.72H423.322C423.791 87.72 424.154 87.8693 424.41 88.168C424.709 88.4667 424.858 88.8293 424.858 89.256V119.464C424.858 119.891 424.709 120.253 424.41 120.552C424.154 120.851 423.791 121 423.322 121H418.01ZM417.754 82.216C417.285 82.216 416.901 82.088 416.602 81.832C416.346 81.5333 416.218 81.1493 416.218 80.68V76.072C416.218 75.6453 416.346 75.2827 416.602 74.984C416.901 74.6853 417.285 74.536 417.754 74.536H423.578C424.047 74.536 424.431 74.6853 424.73 74.984C425.029 75.2827 425.178 75.6453 425.178 76.072V80.68C425.178 81.1493 425.029 81.5333 424.73 81.832C424.431 82.088 424.047 82.216 423.578 82.216H417.754Z" fill="#F66B5C" />
            </svg>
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
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="text-[var(--muted)]"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <>
                  <line x1="4" y1="4" x2="14" y2="14" />
                  <line x1="14" y1="4" x2="4" y2="14" />
                </>
              ) : (
                <>
                  <line x1="3" y1="5" x2="15" y2="5" />
                  <line x1="3" y1="9" x2="15" y2="9" />
                  <line x1="3" y1="13" x2="15" y2="13" />
                </>
              )}
            </svg>
          </button>

          {/* Mobile dropdown */}
          {mobileOpen && (
            <div id="mobile-site-navigation" className="absolute top-12 right-4 left-4 max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain bg-white rounded-lg border border-strong shadow-lg py-2 dropdown-enter">
              <div className="px-3 py-2 border-b border-divider">
                <SearchCombobox mobile />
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
                              className={`block text-base font-medium pl-8 pr-4 py-2 ${
                                isSuggest
                                  ? "text-highlight hover:text-[#e55a4b] hover:bg-black/[0.03]"
                                  : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-black/[0.03]"
                              }`}
                            >
                              {item.label}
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
                    className="block text-base font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-black/[0.03] px-4 py-3"
                  >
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
