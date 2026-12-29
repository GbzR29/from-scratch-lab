"use client";

// ── Top bar of an experience ─────────────────────────────────────────────────
// Way home, the two languages, the buttons of the experience itself (children) and
// full screen, for the element in `root`.

import Link from "next/link";
import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { Mark } from "@/components/brand/Mark";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { EXPLORE_TEXT } from "@/lib/explore/experiences";
import { homeHref } from "@/lib/tracks/urls";

export function ExploreBar({ root, children }: { root: RefObject<HTMLElement | null>; children?: ReactNode }) {
  const { language, setLanguage } = useLanguage();
  const lang = language === "pt" ? "pt" : "en";
  const text = EXPLORE_TEXT[lang];
  const home = homeHref(useUrlLang());

  const [full, setFull] = useState<boolean | null>(null);      // null = the browser cannot
  useEffect(() => {
    const update = () => setFull(document.fullscreenEnabled ? !!document.fullscreenElement : null);
    update();
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  const toggleFull = () => { void (full ? document.exitFullscreen() : root.current?.requestFullscreen())?.catch(() => {}); };
  const fullLabel = full ? text.exitFullscreen : text.fullscreen;

  return (
    <header className="xp-bar">
      <Link href={home} aria-label={text.home}><Mark size={34} /></Link>
      <div>
        {(["en", "pt"] as const).map((code) => (
          <button key={code} type="button" lang={code} aria-pressed={lang === code} onClick={() => setLanguage(code)}>{code.toUpperCase()}</button>
        ))}
        {children}
        {full !== null && (
          <button type="button" onClick={toggleFull} aria-label={fullLabel} title={fullLabel}>
            {full ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>
        )}
      </div>
    </header>
  );
}
