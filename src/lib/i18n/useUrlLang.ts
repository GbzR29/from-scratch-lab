"use client";

// The URL language of the current page ("pt" under /pt, else "en"), so links
// built with the helpers in lib/tracks/urls.ts stay in the same copy.

import { createContext, useContext } from "react";
import { usePathname } from "next/navigation";
import { langOfPath, type UrlLang } from "@/lib/tracks/urls";

/** Set by the LanguageProvider, so the links and the words change language together. */
export const UrlLangContext = createContext<UrlLang | null>(null);

export function useUrlLang(): UrlLang {
  const fromPath = langOfPath(usePathname());
  return useContext(UrlLangContext) ?? fromPath;
}
