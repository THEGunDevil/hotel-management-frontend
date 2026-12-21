"use client";

import { useAdminLang } from "@/lib/adminI18n";

/** Compact English / Bangla switch for the staff and admin pages. */
export function LanguageToggle({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const { lang, setLang, showLanguageToggle } = useAdminLang();
  if (!showLanguageToggle) return null;

  const colors =
    tone === "dark"
      ? "border-white/15 bg-white/5 text-cream-100/75"
      : "border-forest-950/10 bg-white text-ink-500";
  const active =
    tone === "dark"
      ? "bg-white/15 text-white"
      : "bg-forest-700 text-cream-50";

  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex h-9 shrink-0 items-center rounded-lg border p-0.5 text-[0.68rem] font-bold ${colors} ${className}`}
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        aria-label="English"
        className={`grid h-full min-w-7 cursor-pointer place-items-center rounded-md px-1.5 transition-colors ${
          lang === "en" ? active : ""
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("bn")}
        aria-pressed={lang === "bn"}
        aria-label="বাংলা"
        className={`grid h-full min-w-8 cursor-pointer place-items-center rounded-md px-1.5 transition-colors ${
          lang === "bn" ? active : ""
        }`}
      >
        বাং
      </button>
    </div>
  );
}
