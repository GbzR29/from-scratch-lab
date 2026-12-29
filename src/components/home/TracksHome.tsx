// src/components/home/TracksHome.tsx
"use client";

// The home page (/ and /pt), the title beside an engraving that opens
// into live figures, the track catalog, the suggested paths, the one-minute
// experiences and how the lessons work. Reading progress and "continue" come from localStorage.

import "@/styles/home.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import HomeNav from "@/components/home/HomeNav";
import HomeFooter from "@/components/home/HomeFooter";
import HeroFigure from "@/components/home/hero/HeroFigure";
import TrackCatalog from "@/components/home/TrackCatalog";
import ExperiencesSection from "@/components/home/ExperiencesSection";
import PathsSection from "@/components/home/PathsSection";
import { TrackGlyph } from "@/components/brand/TrackGlyph";
import { getTrack } from "@/lib/tracks";
import { TRACK_CATALOG } from "@/lib/tracks/catalog";
import { lastLessonHref, readDone, readLastLesson, readVisited, type LastLesson } from "@/lib/tracks/progress";
import { chapterHref, simulatorsHref } from "@/lib/tracks/urls";
import { useUrlLang } from "@/lib/i18n/useUrlLang";

type Strings = Record<string, string | undefined>;

const fill = (s: string, values: Record<string, number | string>) =>
  s.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m));

// ── Totals, from the track registry ─────────────────────────────────────────

const AVAILABLE = TRACK_CATALOG.filter((info) => getTrack(info.path));
const TOTAL_LESSONS = AVAILABLE.reduce((n, info) => n + (getTrack(info.path)?.chapters.length ?? 0), 0);

/** Any lesson of any track, each lesson with the same chance. */
function randomLesson() {
  const all = AVAILABLE.flatMap((info) => (getTrack(info.path)?.chapters ?? []).map((c) => ({ track: info.path, id: c.id })));
  return all[Math.floor(Math.random() * all.length)];
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function TracksHome() {
  const { t } = useLanguage();
  const urlLang = useUrlLang();
  const ui = t as unknown as Strings;
  const router = useRouter();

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

  // *…* marks the word set in italics
  const [before, word, after] = (ui.homeTitle ?? "Understand how everything *works*").split("*");

  return (
    <div className="home">
      <HomeNav />

      <main className="hm-in">
        <section className="hm-hero">
          <div className="hm-hero-text">
            <p className="hm-facts">{fill(ui.homeFacts ?? "{lessons} lessons · {tracks} tracks · free · no sign-up", { lessons: TOTAL_LESSONS, tracks: AVAILABLE.length })}</p>
            <h1>{before}<em>{word}</em>{after}<i>.</i></h1>
            <p className="hm-lead">{ui.homeLead ?? "Learn science and programming from scratch, with visual lessons and experiments you control."}</p>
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
              <a className={last && lastInfo ? "hm-btn quiet" : "hm-btn"} href="#tracks">{ui.homeChoose ?? "Explore the tracks"}</a>
              <button type="button" className="hm-btn quiet" title={ui.homeSurpriseHint ?? "Opens a random lesson"}
                onClick={() => { const l = randomLesson(); router.push(chapterHref(l.track, l.id, urlLang)); }}>
                {ui.homeSurprise ?? "Surprise me"}
              </button>
            </div>
          </div>
          <HeroFigure />
        </section>

        <section id="tracks" className="hm-sec">
          <TrackCatalog t={ui} visited={visited} done={done} lang={urlLang} />
        </section>

        {/* right after the catalog, so a beginner finds them early */}
        <section id="paths" className="hm-sec">
          <h2>{ui.homePathsTitle ?? "Where to start"}</h2>
          <p className="hm-sec-lead">{ui.homePathsLead}</p>
          <PathsSection t={ui} lang={urlLang} />
        </section>

        <section id="experiences" className="hm-sec">
          <h2>{ui.homeExploreTitle ?? "What fits in one minute?"}</h2>
          <p className="hm-sec-lead">{ui.homeExploreLead ?? "Each one starts with a question and ends at the lesson that explains the answer."}</p>
          <ExperiencesSection start={ui.homeExploreStart ?? "Start"} />
          <Link className="hm-more" href={simulatorsHref(urlLang)}>{ui.homeSims ?? "Simulators you can open on their own"} →</Link>
        </section>

        <section className="hm-sec hm-how">
          <div>
            <h2>{ui.learnHowTitle ?? "How the lessons work"}</h2>
            <p className="hm-sec-lead">{ui.learnLead}</p>
          </div>
          <dl>
            {[
              [ui.learnHow1Title, ui.learnHow1Body],
              [ui.learnHow2Title, ui.learnHow2Body],
              [ui.homeHow4Title, ui.homeHow4Body],
              [ui.learnHow3Title, ui.learnHow3Body],
            ].map(([h, p]) => <div key={h}><dt>{h}</dt><dd>{p}</dd></div>)}
          </dl>
        </section>
      </main>

      <HomeFooter />
    </div>
  );
}
