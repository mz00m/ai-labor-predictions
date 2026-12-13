"use client";

import { useEffect, useState } from "react";
import { MoonIcon } from "@phosphor-icons/react/dist/ssr/Moon";
import { SunIcon } from "@phosphor-icons/react/dist/ssr/Sun";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const isDark = stored === "dark" || (!stored && prefersDark);
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  return (
    <button
      onClick={toggle}
      className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.06] cursor-pointer"
      aria-label="Toggle dark mode"
      aria-pressed={dark}
    >
      {dark ? (
        <SunIcon size={18} color="currentColor" className="text-amber-400" aria-hidden="true" />
      ) : (
        <MoonIcon size={18} color="currentColor" className="text-[var(--muted)]" aria-hidden="true" />
      )}
    </button>
  );
}
