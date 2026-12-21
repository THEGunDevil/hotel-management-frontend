"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import translationsData from "@/lib/translations.json";
import { translateBangla } from "./translate";
import { useSiteSettings } from "./queries";

export type Lang = "en" | "bn";

const STORAGE_KEY = "site_lang";
const LEGACY_KEY = "admin_lang";

type LangContextValue = {
  lang: Lang;
  showLanguageToggle: boolean;
  setLang: (next: Lang) => void;
  t: (text: string) => string;
};

const LangContext = createContext<LangContextValue>({
  lang: "en",
  showLanguageToggle: true,
  setLang: () => {},
  t: (text) => text,
});

const translations = translationsData as Record<string, string>;

export function LangProvider({ children }: { children: React.ReactNode }) {
  const { show_language_toggle: showLanguageToggle } = useSiteSettings(true);
  const [preferredLang, setLangState] = useState<Lang>("en");
  const lang = showLanguageToggle ? preferredLang : "en";
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved =
        localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved === "bn" || saved === "en") setLangState(saved);
    } catch {
      // Storage can be blocked.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, preferredLang);
      localStorage.setItem(LEGACY_KEY, preferredLang);
    } catch {
      // Storage can be blocked.
    }
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
    return () => {
      document.documentElement.lang = "en";
    };
  }, [lang, preferredLang, ready]);

  const t = (text: string) =>
    lang === "bn" ? translateBangla(text) : text;

  return (
    <LangContext.Provider value={{ lang, showLanguageToggle, setLang: setLangState, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}

// Backwards-compatible names used by the admin area.
export const useAdminLang = useLang;
export const AdminLangProvider = LangProvider;

export { translations };
