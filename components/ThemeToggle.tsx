"use client";

import { Moon, Sun } from "lucide-react";

/** Switches the `.dark` class on <html> and remembers the choice. */
export function ThemeToggle({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  function toggle() {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    root.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Storage can be blocked; the theme still changes for this page.
    }
  }

  const colors =
    tone === "dark"
      ? "border-white/15 text-cream-100/75 hover:bg-white/10 hover:text-white"
      : "border-forest-950/10 text-ink-500 hover:bg-forest-950/5 hover:text-forest-900";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border transition-colors ${colors} ${className}`}
    >
      <Moon className="size-4 dark:hidden" />
      <Sun className="hidden size-4 dark:block" />
    </button>
  );
}
