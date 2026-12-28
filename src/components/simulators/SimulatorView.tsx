"use client";

// ── One simulator (/simulators/<id>, /pt/simulators/<id>) ───────────────────
// What it shows, the figure(s) themselves, things to try beside the lesson
// that explains them, and the other simulators. The figures are the lesson's
// own widgets (components/simulators/widgets.tsx) with the lesson's text in
// the reader's language. Styles: src/styles/simulators.css.

import "@/styles/simulators.css";
import Link from "next/link";
import { Suspense, useMemo } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { LearnTopBar } from "@/components/lesson/LearnTopBar";
import { TrackGlyph } from "@/components/brand/TrackGlyph";
import { ReportLink } from "@/components/lesson/ReportLink";
import { SupportNote } from "@/components/lesson/SupportNote";
import { SIMULATOR_WIDGETS } from "@/components/simulators/widgets";
import { trackName } from "@/lib/tracks/crumbs";
import { getTrack } from "@/lib/tracks";
import { getSimulator, SIMULATORS } from "@/lib/simulators/catalog";
import { SIM_TEXT } from "@/lib/simulators/text";
import { SITE_URL, chapterHref, homeHref, simulatorHref, simulatorsHref, type UrlLang } from "@/lib/tracks/urls";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { useLessonText } from "@/lib/i18n/lessons";
import type { TrackTranslations } from "@/lib/tracks/types";

type Strings = Record<string, string | undefined>;

export default function SimulatorView({ id }: { id: string }) {
  const { t, language } = useLanguage();
  const ui = t as unknown as Strings;
  // Links stay in the URL's copy; the words follow the reading language, as in a lesson
  // (a reader who chose PT sees PT on an English URL too; ES and ZH have no simulator text yet)
  const urlLang = useUrlLang();
  const lang: UrlLang = language === "pt" ? "pt" : "en";
  const c = SIM_TEXT[lang];
  const sim = getSimulator(id)!;
  const lessonText = useLessonText(sim.trackId, language);
  const widgetT = useMemo(() => ({ ...t, ...lessonText?.strings }) as TrackTranslations, [t, lessonText]);

  const chapter = getTrack(sim.track)?.chapters.find((ch) => ch.id === sim.chapter);
  const lessonTitle = lessonText?.titles[sim.chapter] ?? chapter?.title ?? sim.chapter;
  const lessonHref = chapterHref(sim.track, sim.chapter, urlLang);
  const track = trackName(ui, sim.track);
  const widgets = SIMULATOR_WIDGETS[sim.id] ?? [];
  const others = SIMULATORS.filter((s) => s.id !== sim.id);

  return (
    <div className="learn sim">
      <LearnTopBar crumbs={[
        { label: ui.learnCrumb ?? "tracks", href: homeHref(urlLang) },
        { label: c.crumb, href: simulatorsHref(urlLang) },
        { label: sim.name[lang] },
      ]} />

      <main className="sim-in">
        <header className="sim-head">
          <Link className="sim-kicker" href={lessonHref}>
            <TrackGlyph id={sim.trackId} size={22} />
            {track} · {c.from} “{lessonTitle}”
          </Link>
          <h1 className="sim-title">{sim.title[lang]}</h1>
          <p>{sim.summary[lang]}</p>
          {sim.needs === "webgl2" && <p className="sim-needs">{c.webgl2}</p>}
        </header>

        {/* The figures wait for their text, as in a lesson, so they never flash English first */}
        <div className="sim-stage">
          {lessonText ? (
            <Suspense fallback={<div className="sim-wait" aria-busy="true" />}>
              {widgets.map((Widget, i) => <Widget key={i} t={widgetT} />)}
            </Suspense>
          ) : <div className="sim-wait" aria-busy="true" />}
        </div>

        <div className="sim-after">
          <section className="sim-try">
            <h2>{c.tryThis}</h2>
            <ol>{sim.tryThis[lang].map((step, i) => <li key={i}>{step}</li>)}</ol>
          </section>
          <section className="sim-lesson">
            <h2>{c.lesson}</h2>
            <Link href={lessonHref}>
              <TrackGlyph id={sim.trackId} size={34} />
              <span>
                <small>{track}{chapter?.minRead ? ` · ${chapter.minRead} min` : ""}</small>
                <b>{lessonTitle}</b>
              </span>
              <i aria-hidden="true">→</i>
            </Link>
          </section>
        </div>

        <div className="sim-support"><SupportNote text={c.support} link={c.supportLink} />
          <ReportLink withContact className="mt-4 justify-center"
            report={{ place: `simulators/${sim.id}`, title: sim.name[lang], url: SITE_URL + simulatorHref(sim.id, urlLang), lang }} />
        </div>

        {others.length > 0 && (
          <nav className="sim-others" aria-label={c.others}>
            <h2>{c.others}</h2>
            <ul>
              {others.map((s) => (
                <li key={s.id}>
                  <Link href={simulatorHref(s.id, urlLang)}><TrackGlyph id={s.trackId} size={22} />{s.name[lang]}</Link>
                </li>
              ))}
            </ul>
            <Link className="sim-all" href={simulatorsHref(urlLang)}>{c.all} →</Link>
          </nav>
        )}
      </main>
    </div>
  );
}
