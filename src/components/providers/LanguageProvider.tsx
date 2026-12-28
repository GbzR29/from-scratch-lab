"use client";

// ── Language ────────────────────────────────────────────────────────────────
// Pages under /pt (the home page, tracks, lessons) are Portuguese by URL, so
// search engines index them in PT; visiting one also saves PT as the reader's
// choice. Elsewhere the saved choice applies (English by default). Picking a
// language moves to that language's copy of the page when there is one.

import React, { createContext, useContext, useState, useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { translations, Language } from "@/lib/i18n";
import { langOfPath, pathInLang, type UrlLang } from "@/lib/tracks/urls";
import { UrlLangContext } from "@/lib/i18n/useUrlLang";
import { readingHeadingId } from "@/components/lesson/headingId";
import { carrySettings } from "@/components/lesson/kit/liveSettings";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations.en;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const noSubscription = () => () => {};

/** `builtInEnglish`: the page is one English file served at any address (the global
    404), so the first render repeats it and the address's language comes right after. */
export function LanguageProvider({ children, builtInEnglish = false }: { children: React.ReactNode; builtInEnglish?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const linkLang: UrlLang = builtInEnglish && !hydrated ? "en" : langOfPath(pathname);
  const urlLang: Language | null = linkLang === "pt" ? "pt" : null;
  const [saved, setSaved] = useState<Language>("en");
  const language = urlLang ?? saved;

  // The saved choice, read once; a /pt page makes PT the choice
  useEffect(() => {
    if (urlLang) {
      setSaved(urlLang);
      localStorage.setItem("lang", urlLang);
      return;
    }
    const stored = localStorage.getItem("lang") as Language;
    if (stored && translations[stored]) setSaved(stored);
  }, [urlLang]);

  useEffect(() => {
    document.documentElement.lang = language === "pt" ? "pt-BR" : language;
  }, [language]);

  const setLanguage = (lang: Language) => {
    setSaved(lang);
    localStorage.setItem("lang", lang);
    // Move to this page's copy in the new language, if it has one
    const target = lang === "pt" || lang === "en" ? pathInLang(pathname, lang) : pathInLang(pathname, "en");
    if (!target || target === pathname) return;
    // The figures keep their settings; a lesson reopens at the section being read
    carrySettings(target, window.location.search);
    const reading = readingHeadingId();
    const hash = reading === null ? window.location.hash : reading && `#${reading}`;
    router.push(target + window.location.search + hash);
  };

  const t = translations[language] as typeof translations.en;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <UrlLangContext.Provider value={linkLang}>{children}</UrlLangContext.Provider>
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};
