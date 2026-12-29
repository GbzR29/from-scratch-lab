"use client";

// ── Experiences (/explore, /pt/explore) ──────────────────────────────────────
// Every full-screen experience, as cards, from lib/explore/experiences. The page
// is laid out like /simulators: src/styles/simulators.css.

import "@/styles/simulators.css";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { LearnTopBar } from "@/components/lesson/LearnTopBar";
import { EXPERIENCES, EXPLORE_TEXT, type ExperienceId } from "@/lib/explore/experiences";
import { homeHref } from "@/lib/tracks/urls";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { ExploreCard } from "./ExploreCard";

const IDS = Object.keys(EXPERIENCES) as ExperienceId[];

export default function ExploreIndex() {
  const { t, language } = useLanguage();
  const ui = t as unknown as Record<string, string | undefined>;
  const text = EXPLORE_TEXT[language === "pt" ? "pt" : "en"];

  return (
    <div className="learn sim">
      <LearnTopBar crumbs={[{ label: ui.learnCrumb ?? "tracks", href: homeHref(useUrlLang()) }, { label: text.name.toLowerCase() }]} />
      <main className="sim-in">
        <header className="sim-head">
          <h1>{text.name}</h1>
          <p>{text.lead}</p>
          <span className="sim-count">{text.count(IDS.length)}</span>
        </header>
        <div className="xc-row xc-pairs">
          {IDS.map((id) => <ExploreCard key={id} id={id} />)}
        </div>
      </main>
    </div>
  );
}
