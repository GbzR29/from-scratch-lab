"use client";

// ── Footer ──────────────────────────────────────────────────────────────────
// The name, the author, the project's links and the year. Styles: .hm-foot in home.css.

import { useLanguage } from "@/components/providers/LanguageProvider";
import { CoffeeCup } from "@/components/nav/CoffeeCup";
import { LINKS } from "@/components/nav/links";
import { BRAND } from "@/components/nav/siteLinks";
import { Mark } from "@/components/brand/Mark";

export default function HomeFooter() {
  const { t } = useLanguage();

  return (
    <footer className="hm-foot">
      <div className="hm-in">
        <span className="hm-brand"><Mark size={25} /><span className="hm-brand-name">{BRAND}</span></span>
        <a href={LINKS.author}>Gabriel Carvalho</a>
        <a href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href={LINKS.kofi} target="_blank" rel="noopener noreferrer" className="hm-kofi"><CoffeeCup size={14} />{t.footCoffee}</a>
        <span>{new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
