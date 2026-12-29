// src/components/home/TracksHome.tsx
"use client";

// The home page (/ and /pt), drawn as a set of sheets: the title sheet with a
// live figure, the track catalog, a gallery of live figures, the suggested
// paths and how the lessons work. Reading progress and "continue" come from localStorage.

import "@/styles/home.css";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import HomeNav from "@/components/home/HomeNav";
import HomeFooter from "@/components/home/HomeFooter";
import HeroFigure, { useHeroDeck } from "@/components/home/hero/HeroFigure";
import TrackCatalog from "@/components/home/TrackCatalog";
import FigureGallery from "@/components/home/FigureGallery";
import { ExploreCard } from "@/components/explore/ExploreCard";
import PathsSection from "@/components/home/PathsSection";
import { TrackGlyph } from "@/components/brand/TrackGlyph";
import { getTrack } from "@/lib/tracks";
import { TRACK_CATALOG } from "@/lib/tracks/catalog";
import { lastLessonHref, readDone, readLastLesson, readVisited, type LastLesson } from "@/lib/tracks/progress";
import { CHAOS_TEXT } from "@/lib/explore/chaosText";
import { exploreHref, simulatorsHref } from "@/lib/tracks/urls";
import { useUrlLang } from "@/lib/i18n/useUrlLang";

type Strings = Record<string, string | undefined>;

const fill = (s: string, values: Record<string, number | string>) =>
  s.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m));

// ── Totals, from the track registry ─────────────────────────────────────────

const AVAILABLE = TRACK_CATALOG.filter((info) => getTrack(info.path));
const TOTAL_LESSONS = AVAILABLE.reduce((n, info) => n + (getTrack(info.path)?.chapters.length ?? 0), 0);

// ── Page ─────────────────────────────────────────────────────────────────────

export default function TracksHome() {
  const { t, language } = useLanguage();
  const urlLang = useUrlLang();
  const ui = t as unknown as Strings;
  const sheet = ui.homeSheet ?? "Sheet";
  const hero = useHeroDeck();

  // Progress lives in localStorage, so it is read after mount (the server has none)
  const [visited, setVisited] = useState<Record<string, number>>({});
  const [done, setDone] = useState<Record<string, number>>({});
  const [last, setLast] = useState<LastLesson | null>(null);
  useEffect(() => {
    setVisited(Object.fromEntries(AVAILABLE.map((info) => [info.id, readVisited(info.id).size])));
    setDone(Object.fromEntries(AVAILABLE.map((info) => [info.id, readDone(info.id).size])));
    const l = readLastLesson();
    setLast(l && getTrack(l.track) ? l : null);
  }, []);
  const lastInfo = last ? TRACK_CATALOG.find((info) => info.path === last.track) : undefined;

  const title = ui.learnHeroTitle ?? "Learn from scratch";

  return (
    <div className="home">
      <HomeNav />

      <main>
        {/* ── Sheet 01: title ── */}
        <section className="hm-hero hm-in">
          <div className="hm-hero-text">
            <div className="hm-sheet hm-label">
              <b>{sheet} 01</b>
              <span>{fill(ui.homeFacts ?? "{lessons} lessons · {tracks} tracks · free · no sign-up", { lessons: TOTAL_LESSONS, tracks: AVAILABLE.length })}</span>
            </div>
            <h1>{title}<i>.</i></h1>
            <p className="hm-tagline">{ui.homeTagline}</p>
            <p className="hm-lead">{ui.learnLead}</p>
            <div className="hm-actions">
              {last && lastInfo && (
                <Link className="hm-resume" href={lastLessonHref(last, urlLang)}>
                  <TrackGlyph id={lastInfo.id} size={30} />
                  <span>
                    <small>{ui.homeContinue ?? "Continue"}{last.number ? ` · ${last.number}` : ""}</small>
                    <span>{last.title ?? lastInfo.title}</span>
                    {last.section && last.sectionTitle && <em>{last.sectionTitle}</em>}
                  </span>
                </Link>
              )}
              <a className={last && lastInfo ? "hm-btn quiet" : "hm-btn"} href="#tracks">{ui.homeChoose ?? "Choose a track"} →</a>
              <Link className="hm-btn quiet" href={exploreHref("chaos", urlLang)}>{CHAOS_TEXT[language === "pt" ? "pt" : "en"].heroLink}</Link>
            </div>
          </div>
          <HeroFigure index={hero.index} onNext={hero.next} />
        </section>

        {/* ── Sheet 02: catalog ── */}
        <section id="tracks" className="hm-sec alt">
          <div className="hm-in">
            <div className="hm-sec-head">
              <div>
                <div className="hm-kicker hm-label">{sheet} 02 · {ui.homeCatalog ?? "catalog"}</div>
                <h2>{ui.learnTracks ?? "Tracks"}</h2>
              </div>
            </div>
            <TrackCatalog t={ui} visited={visited} done={done} lang={urlLang} />
          </div>
        </section>

        {/* ── Sheet 03: paths, right after the catalog so a beginner finds them early ── */}
        <section id="paths" className="hm-sec">
          <div className="hm-in">
            <div className="hm-kicker hm-label">{sheet} 03 · {ui.homeAssembly ?? "assembly"}</div>
            <h2>{ui.homePathsTitle ?? "Where to start"}</h2>
            <p className="hm-sec-lead">{ui.homePathsLead}</p>
            <PathsSection t={ui} lang={urlLang} />
          </div>
        </section>

        {/* ── Sheet 04: figures ── */}
        <section id="figures" className="hm-sec alt">
          <div className="hm-in">
            <div className="hm-kicker hm-label">{sheet} 04 · {ui.homeGallery ?? "figures"}</div>
            <h2>{ui.homeGalleryTitle ?? "Figures you can move"}</h2>
            <p className="hm-sec-lead">{ui.homeGalleryLead}</p>
            <div className="xc-pair">
              <ExploreCard id="random" />
              <ExploreCard id="chaos" />
            </div>
            <FigureGallery heroIndex={hero.index} sheet={4} lang={urlLang} />
            <Link className="hm-gal-more" href={simulatorsHref(urlLang)}>{ui.homeGallerySims ?? "Simulators you can open on their own"} →</Link>
          </div>
        </section>

        {/* ── Sheet 05: how the lessons work ── */}
        <section className="hm-sec hm-band">
          <div className="hm-in">
            <div className="hm-kicker hm-label">{sheet} 05 · {ui.homeSpec ?? "specification"}</div>
            <h2>{ui.learnHowTitle ?? "How the lessons work"}</h2>
            <div className="hm-spec">
              {[
                [ui.learnHow1Title, ui.learnHow1Body],
                [ui.learnHow2Title, ui.learnHow2Body],
                [ui.homeHow4Title, ui.homeHow4Body],
                [ui.learnHow3Title, ui.learnHow3Body],
              ].map(([h, p], i) => (
                <div key={i}>
                  <span>5.{i + 1}</span>
                  <h3>{h}</h3>
                  <p>{p}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <HomeFooter />
    </div>
  );
}
