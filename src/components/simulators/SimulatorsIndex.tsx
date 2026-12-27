"use client";

// ── Simulators (/simulators, /pt/simulators) ────────────────────────────────
// Every simulator as one ruled row: its track's glyph, its name and summary,
// the lesson it comes from. Styles: src/styles/simulators.css.

import "@/styles/simulators.css";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { LearnTopBar } from "@/components/lesson/LearnTopBar";
import { TrackGlyph } from "@/components/brand/TrackGlyph";
import { trackName } from "@/lib/tracks/crumbs";
import { SIMULATORS } from "@/lib/simulators/catalog";
import { SIM_TEXT } from "@/lib/simulators/text";
import { homeHref, simulatorHref, type UrlLang } from "@/lib/tracks/urls";
import { useUrlLang } from "@/lib/i18n/useUrlLang";

type Strings = Record<string, string | undefined>;

/** The first sentence of a summary, for the list. */
const firstSentence = (s: string) => s.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? s;

export default function SimulatorsIndex() {
  const { t, language } = useLanguage();
  const ui = t as unknown as Strings;
  // Links stay in the URL's copy; the words follow the reading language, as in a lesson
  // (a reader who chose PT sees PT on an English URL too; ES and ZH have no simulator text yet)
  const urlLang = useUrlLang();
  const lang: UrlLang = language === "pt" ? "pt" : "en";
  const c = SIM_TEXT[lang];

  return (
    <div className="learn sim">
      <LearnTopBar crumbs={[{ label: ui.learnCrumb ?? "tracks", href: homeHref(urlLang) }, { label: c.crumb }]} />

      <main className="sim-in">
        <header className="sim-head">
          <h1>{c.name}</h1>
          <p>{c.lead}</p>
          <span className="sim-count">{c.count(SIMULATORS.length)}</span>
        </header>

        <ol className="sim-list">
          {SIMULATORS.map((sim) => (
            <li key={sim.id}>
              <Link className="sim-row" href={simulatorHref(sim.id, urlLang)}>
                <span className="sim-glyph"><TrackGlyph id={sim.trackId} size={44} /></span>
                <span className="sim-row-text">
                  <small>{trackName(ui, sim.track)}</small>
                  <b>{sim.name[lang]}</b>
                  <span>{firstSentence(sim.summary[lang])}</span>
                </span>
                <span className="sim-open" aria-hidden="true">{c.open} →</span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
