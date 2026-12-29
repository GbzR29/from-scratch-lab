// app/[trackPath]/(lesson)/LessonView.tsx
"use client";

// The lesson reader for every chapter of every track. It lives in the
// (lesson) layout, so moving between /<track> and /<track>/<id> keeps it
// mounted; the pages under it only supply metadata.

import { ChapterBoundary } from "@/components/lesson/ChapterBoundary";
import { ChapterContent } from "@/components/lesson/ChapterContent";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { chapterHref, decodeSegment, homeHref, langOfPath, trackHref, type UrlLang } from "@/lib/tracks/urls";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getTrack } from "@/lib/tracks";
import type { TrackTranslations } from "@/lib/tracks/types";
import { rememberLastLesson, useLessonProgress } from "@/lib/tracks/progress";
import { chapterDates, formatDate } from "@/lib/tracks/dates";
import { trackCrumbs, trackName as trackNameOf } from "@/lib/tracks/crumbs";
import { useLessonText } from "@/lib/i18n/lessons";
import { getReference, referenceHref } from "@/lib/reference";
import { chapterNames } from "@/lib/reference/usage";
import { LessonSidebar } from "@/components/sidebar/LessonSidebar";
import { DocsLayout } from "@/components/lesson/DocsLayout";
import { OnThisPage, type TocHeading } from "@/components/lesson/OnThisPage";
import { ChapterPager } from "@/components/lesson/ChapterPager";
import { LessonComplete } from "@/components/lesson/LessonComplete";
import { findHeading, noteJump, readingHeadingId } from "@/components/lesson/headingId";
import { LessonLookContext } from "@/components/lesson/look";
import { ReportLink } from "@/components/lesson/ReportLink";
import { SaveButton } from "@/components/study/SaveButton";
import { SupportNote } from "@/components/lesson/SupportNote";
import { FigureMark } from "@/components/lesson/FigureMark";
import { BeforeYouStart, PrereqProvider } from "@/components/lesson/Prerequisites";
import { ReferenceProvider } from "@/components/reference/RefToken";
import { ChapterFunctions } from "@/components/reference/ChapterFunctions";
import { useChapterSteps } from "@/components/lesson/focus/useChapterSteps";
import { FocusNav, FocusProgress, ModeToggle, useFocusView, useLessonMode } from "@/components/lesson/focus/FocusMode";

// ─── Page ─────────────────────────────────────────────────────────────────────

/** Whether the address bar already points at this chapter. */
function urlShows(trackPath: string, chapterId: string, lang: UrlLang): boolean {
  const here = decodeSegment(window.location.pathname).replace(/\/$/, "");
  return here === `${decodeSegment(trackHref(trackPath, lang))}/${chapterId}`;
}

/** Focus-mode step from ?step= (1-based in the URL, 0-based here). */
function readStepParam(): number {
  if (typeof window === "undefined") return 0;
  const n = Number(new URLSearchParams(window.location.search).get("step"));
  return Number.isInteger(n) && n > 0 ? n - 1 : 0;
}

/** The section this history entry was left at: a reload or back / forward returns there ("" = the start). */
function sectionInHistory(): string | null {
  const s = (window.history.state as { lessonSection?: unknown } | null)?.lessonSection;
  return typeof s === "string" ? s : null;
}

/** Scrolls so the top of `el` sits just under the sticky top bar. */
function scrollBelowBar(el: HTMLElement | null) {
  if (!el) return;
  const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 49;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - bar - 12, behavior: "smooth" });
}

export default function LessonView() {
  const router   = useRouter();
  const params   = useParams();
  const { t, language } = useLanguage();

  const trackPath = params?.trackPath
    ? decodeSegment(params.trackPath as string)
    : "";
  // The chapter in the URL (/<track>/<id>)
  const chapterParam = params?.chapterId ? decodeSegment(params.chapterId as string) : null;
  // Under /pt every lesson link stays in the Portuguese copy
  const urlLang   = langOfPath(usePathname());
  const track     = getTrack(trackPath);
  const reference = getReference(trackPath);

  // Starts at the URL's chapter, so the server already renders the lesson
  // (search engines and link previews read that HTML)
  const [activeChapterId, setActiveChapterId] = useState<string>(() => {
    if (!track) return "";
    return track.chapters.some((c) => c.id === chapterParam) ? chapterParam! : track.chapters[0].id;
  });
  const [headings, setHeadings]               = useState<TocHeading[]>([]);
  const [activeTocId, setActiveTocId]         = useState<string>("");

  const contentRef = useRef<HTMLDivElement>(null);

  // Lesson text in the current language (null while it downloads), merged over
  // the global UI strings; chapter titles and sections are translated for display.
  const lessonText = useLessonText(track?.id, language);
  const lessonT = useMemo(
    () => ({ ...t, ...lessonText?.strings }) as TrackTranslations,
    [t, lessonText],
  );
  const shownChapters = useMemo(
    () => (track?.chapters ?? []).map((c) => ({
      ...c,
      title: lessonText?.titles[c.id] ?? c.title,
      section: c.section && (lessonText?.sections[c.section] ?? c.section),
    })),
    [track, lessonText],
  );
  const { visited, done, markVisited, setDone } = useLessonProgress(track?.id ?? "");
  const finishOpen = useCallback((on: boolean) => { if (activeChapterId) setDone(activeChapterId, on); }, [activeChapterId, setDone]);

  // Reference functions mentioned in the open chapter (scanned once its content has loaded)
  const [chapterFns, setChapterFns] = useState<string[]>([]);
  useEffect(() => {
    const chapter = track?.chapters.find((c) => c.id === activeChapterId);
    setChapterFns([]);
    if (!chapter || !reference) return;
    let alive = true;
    chapterNames(chapter, reference).then((names) => { if (alive) setChapterFns(names); });
    return () => { alive = false; };
  }, [track, reference, activeChapterId]);

  // Follow the URL (first load, back/forward, links): its chapter, else the first one
  useEffect(() => {
    if (!track) return;
    const valid = chapterParam !== null && track.chapters.some((c) => c.id === chapterParam);
    setActiveChapterId(valid ? chapterParam : track.chapters[0].id);
  }, [track, chapterParam]);

  // The section named in the URL (#…), until its heading is on the page
  const pendingHash = useRef("");

  // On chapter change: mark visited, move the URL to the chapter, scroll to top
  // (or leave the scroll to the URL's section, once it has rendered).
  useEffect(() => {
    if (!activeChapterId || !track) return;
    markVisited(activeChapterId);
    const arrived = urlShows(trackPath, activeChapterId, urlLang);
    pendingHash.current = arrived ? sectionInHistory() ?? decodeSegment(window.location.hash.slice(1)) : "";
    noteJump(pendingHash.current);
    if (!arrived) router.push(chapterHref(trackPath, activeChapterId, urlLang), { scroll: false });
    if (!pendingHash.current) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeChapterId, markVisited, track, trackPath, router, urlLang]);

  // Remember this chapter (with its title in the reading language) for the home page's "resume"
  const openIndex = track?.chapters.findIndex((c) => c.id === activeChapterId) ?? -1;
  const openTitle = shownChapters[openIndex]?.title;
  useEffect(() => {
    if (!activeChapterId || openIndex < 0) return;
    rememberLastLesson({ track: trackPath, chapter: activeChapterId, title: openTitle, number: openIndex + 1 });
  }, [trackPath, activeChapterId, openIndex, openTitle]);

  // Extract headings from the rendered chapter. Content arrives asynchronously
  // (it is downloaded on demand), so watch the DOM instead of reading it once.
  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;
    let last = "", lastIds = "";
    const read = () => {
      const nodes = Array.from(root.querySelectorAll("h2, h3")).filter((h) => h.id);
      const ids = nodes.map((h) => h.id).join("|");
      const key = ids + nodes.map((h) => h.textContent).join("|");   // the text changes with the language, the ids do not
      if (key === last) return;
      last = key;
      setHeadings(nodes.map((h) => ({
        id: h.id,
        text: h.textContent ?? "",
        level: (h.tagName === "H2" ? 2 : 3) as 2 | 3,
      })));
      if (ids !== lastIds) setActiveTocId(nodes[0]?.id ?? "");
      lastIds = ids;
    };
    let id = setTimeout(read, 60);
    const mo = new MutationObserver(() => { clearTimeout(id); id = setTimeout(read, 60); });
    mo.observe(root, { childList: true, subtree: true });
    return () => { clearTimeout(id); mo.disconnect(); };
  }, [activeChapterId]);

  // ── Prerequisites: opening one remembers where to come back to ─────────────
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const openPrereq = useCallback((id: string) => {
    setReturnTo(activeChapterId);
    setActiveChapterId(id);
  }, [activeChapterId]);

  // ── Focus mode: one h2 section per step ────────────────────────────────────
  const [mode, setMode] = useLessonMode();
  const focus = mode === "focus";
  const chapterNo = openIndex + 1;
  const { steps, figures } = useChapterSteps(contentRef, chapterNo, activeChapterId);
  const [step, setStep] = useState(0);
  const stepFromUrl = useRef<number | null>(readStepParam());
  const stepAnchorRef = useRef<HTMLDivElement>(null);

  // A new chapter starts at its first step (the URL's step only on first load)
  useEffect(() => {
    if (!activeChapterId) return;
    setStep(stepFromUrl.current ?? 0);
    stepFromUrl.current = null;
  }, [activeChapterId]);

  // Keep the step inside the chapter once its steps are known
  useEffect(() => {
    if (steps.length && step > steps.length - 1) setStep(steps.length - 1);
  }, [steps.length, step]);

  // ?step= mirrors the step while focus mode is on
  // (left alone while a move to another chapter's URL is still under way)
  useEffect(() => {
    if (!activeChapterId || !track || !urlShows(trackPath, activeChapterId, urlLang)) return;
    const url = new URL(window.location.href);
    if (focus && step > 0) url.searchParams.set("step", String(step + 1));
    else url.searchParams.delete("step");
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [focus, step, activeChapterId, track, trackPath, urlLang]);

  const nextChapter = shownChapters[openIndex + 1];
  const moveTo = useCallback((i: number) => {
    setStep(i);
    // The section in the URL is no longer the one shown, and on load it would win over ?step=
    const url = new URL(window.location.href);
    if (url.hash) { url.hash = ""; window.history.replaceState(window.history.state, "", url); }
    requestAnimationFrame(() => scrollBelowBar(stepAnchorRef.current));
  }, []);
  const go = useCallback((delta: 1 | -1) => {
    const target = step + delta;
    if (target < 0) return;
    if (target >= steps.length) { if (nextChapter) setActiveChapterId(nextChapter.id); return; }
    moveTo(target);
  }, [step, steps.length, nextChapter, moveTo]);

  // ── Where the reader is, for "continue" ────────────────────────────────────
  // Nothing is saved until the reader leaves the start of the chapter: opening it
  // must not replace the section stored by the last visit.
  const placeChapter = useRef("");
  const moved = useRef(false);
  const savePlace = useCallback((section: string, sectionTitle: string) => {
    if (!section && !moved.current) return;
    if (openIndex < 0 || !urlShows(trackPath, activeChapterId, urlLang)) return;
    moved.current = true;
    rememberLastLesson({ track: trackPath, chapter: activeChapterId, title: openTitle, number: openIndex + 1, section, sectionTitle });
    if (sectionInHistory() !== section) window.history.replaceState({ ...window.history.state, lessonSection: section }, "");
  }, [trackPath, activeChapterId, urlLang, openTitle, openIndex]);

  useEffect(() => {
    // On the render that changes chapter, `step` and `steps` are still the previous chapter's
    if (placeChapter.current !== activeChapterId) {
      placeChapter.current = activeChapterId;
      moved.current = false;
      return;
    }
    if (!focus || !steps[step]) return;
    savePlace(step > 0 ? steps[step].id ?? "" : "", step > 0 ? steps[step].title ?? "" : "");
  }, [activeChapterId, focus, step, steps, savePlace]);

  useEffect(() => {
    if (focus) return;
    let timer = 0;
    const save = () => {
      timer = 0;
      const id = pendingHash.current ? null : readingHeadingId();
      if (id !== null) savePlace(id, id ? document.getElementById(id)?.textContent ?? "" : "");
    };
    const onScroll = () => { timer ||= window.setTimeout(save, 300); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(timer); window.removeEventListener("scroll", onScroll); };
  }, [focus, savePlace]);

  useFocusView({ rootRef: contentRef, enabled: focus, step, count: steps.length, go });

  // ── Clean look (components/lesson/look.tsx) ────────────────────────────────
  // Sections folded from their heading are hidden through their data-step tags.
  const clean = !!track;
  const [folded, setFolded] = useState<Set<string>>(() => new Set());
  useEffect(() => setFolded(new Set()), [activeChapterId]);
  const toggleFold = useCallback((headingId: string) => {
    setFolded((prev) => {
      const next = new Set(prev);
      if (next.has(headingId)) next.delete(headingId); else next.add(headingId);
      return next;
    });
  }, []);
  const look = useMemo(
    () => ({ clean, canFold: clean && !focus, folded, toggleFold }),
    [clean, focus, folded, toggleFold],
  );
  const foldCss = look.canFold
    ? steps.map((s, i) => (s.id && folded.has(s.id) ? `.lesson-body article>[data-step="${i}"]:not(h2){display:none}` : "")).join("")
    : "";

  // "On this page" and the header's figure count: in focus mode open the
  // element's step; in reading mode unfold its section if it is folded; then scroll to it
  const jumpTo = useCallback((el: HTMLElement | null, behavior: ScrollBehavior = "smooth") => {
    if (!el) return;
    const owner = el.closest<HTMLElement>("article > [data-step]");
    const s = Number(owner?.dataset.step ?? 0);
    if (focus) {
      setStep(s);
      requestAnimationFrame(() => scrollBelowBar(el.tagName === "H2" ? stepAnchorRef.current : el));
      return;
    }
    const section = steps[s]?.id;
    if (section && folded.has(section) && el.tagName !== "H2") {
      toggleFold(section);
      requestAnimationFrame(() => requestAnimationFrame(() => el.scrollIntoView({ behavior, block: "start" })));
      return;
    }
    el.scrollIntoView({ behavior, block: "start" });
  }, [focus, steps, folded, toggleFold]);
  // The URL follows the jump, so copying it links to the section
  const jumpToHeading = useCallback((id: string, behavior?: ScrollBehavior) => {
    noteJump(id);
    jumpTo(document.getElementById(id), behavior);
    window.history.replaceState(window.history.state, "", `#${id}`);
  }, [jumpTo]);
  useEffect(() => {
    if (!pendingHash.current || !contentRef.current || headings.length === 0) return;
    const el = findHeading(contentRef.current, pendingHash.current);
    if (!el) return;                       // perhaps a translated heading whose text is still loading
    pendingHash.current = "";
    jumpToHeading(el.id, "instant");
  }, [headings, jumpToHeading]);
  const jumpToFigure = () => jumpTo(contentRef.current?.querySelector<HTMLElement>("[data-figure]") ?? null);

  // Scroll spy — highlights ToC item as user scrolls
  useEffect(() => {
    if (!contentRef.current || headings.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveTocId(entry.target.id);
          }
        }
      },
      { rootMargin: "-80px 0px -55% 0px", threshold: 0 },
    );
    headings.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [headings]);

  if (!track || !activeChapterId) return null;

  const ui = t as unknown as Record<string, string | undefined>;
  const trackName      = trackNameOf(ui, trackPath);
  const reportPage     = {
    place: `${trackPath}/${activeChapterId}`,
    title: `${shownChapters[openIndex]?.title ?? activeChapterId} (${trackName})`,
    lang: language === "pt" ? "pt" as const : "en" as const,
  };
  const currentIndex   = track.chapters.findIndex((c) => c.id === activeChapterId);
  const currentChapter = shownChapters[currentIndex];
  const dates          = chapterDates(track?.id, currentChapter?.id);
  const chapterOf      = (ui.lessonChapterOf ?? "chapter {n} of {total}")
    .replace("{n}", String(currentIndex + 1))
    .replace("{total}", String(track.chapters.length));
  const focusSteps     = focus && steps.length > 1;
  const lastStep       = !focusSteps || step >= steps.length - 1;

  const backChapter    = returnTo && returnTo !== activeChapterId ? shownChapters.find((c) => c.id === returnTo) : undefined;
  const prereqLabels   = {
    beforeStart: ui.lessonBeforeStart ?? "Before you start",
    buildsOn: ui.lessonBuildsOn ?? "This lesson assumes familiarity with the following topics:",
    read: ui.lessonRead ?? "read",
    review: ui.lessonReview ?? "review",
    open: ui.lessonReviewOpen ?? "open the lesson",
  };

  return (
    <ReferenceProvider reference={reference}>
    <PrereqProvider chapters={shownChapters} visited={done} open={openPrereq} labels={prereqLabels}>
    <LessonLookContext.Provider value={look}>
      <DocsLayout
        wide={clean}
        crumbs={[...trackCrumbs(ui, trackPath, urlLang), { label: currentChapter?.title ?? "" }]}
        drawerTitle={t.lessonChapters ?? "Chapters"}
        drawerKey={activeChapterId}
        backHref={homeHref(urlLang)}
        backLabel={ui.lessonAllTracks ?? "All tracks"}
        left={
          <LessonSidebar
            track={track}
            title={trackName}
            chapters={shownChapters}
            activeId={activeChapterId}
            visited={visited}
            done={done}
            onSelect={setActiveChapterId}
            chapterHref={(id) => chapterHref(trackPath, id, urlLang)}
            t={t}
            referenceHref={reference ? referenceHref(reference) : undefined}
          />
        }
        right={<OnThisPage headings={headings} activeId={activeTocId} label={ui.lessonOnThisPage ?? "On this page"} onJump={jumpToHeading}
          footer={<ReportLink page={{ ...reportPage, section: headings.find((h) => h.id === activeTocId) }} className="mt-6" />} />}
      >
        <div className={clean ? "lesson-wide" : undefined}>
        {foldCss && <style>{foldCss}</style>}
        {/* Back to the chapter a prerequisite link came from */}
        {backChapter && (
          <button
            type="button"
            onClick={() => { setReturnTo(null); setActiveChapterId(backChapter.id); }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 font-mono text-[12px] text-[var(--text-muted)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
          >
            ← {ui.lessonBackTo ?? "back to"} <span className="font-sans text-[13px] text-[var(--text-main)]">{backChapter.title}</span>
          </button>
        )}

        {/* Chapter header */}
        <header className="lb-head mb-10 pb-6 border-b border-[var(--border)] space-y-3">
          <p className="lb-kicker">
            {currentChapter?.section ?? trackName} · {chapterOf}
          </p>
          <h1 className="font-display text-[2.4rem] md:text-[3.5rem] leading-[1.04] tracking-[-0.015em] [text-wrap:balance]">
            {currentChapter?.title}
          </h1>
          <div className="lb-meta">
            <p className="lb-facts">
              {currentChapter?.minRead && (
                <span>{currentChapter.minRead} {t.lessonMinRead ?? "min read"}</span>
              )}
              {figures > 0 && (
                <button type="button" className="lb-figs" onClick={jumpToFigure} title={ui.lessonFiguresJump ?? "Go to the first figure"}>
                  <FigureMark />
                  {(figures === 1 ? ui.lessonFigure ?? "1 figure" : ui.lessonFigures ?? "{n} figures").replace("{n}", String(figures))}
                </button>
              )}
              {dates && (
                <span className="lb-dates"><span>
                  {t.lessonCreated ?? "created"} <time dateTime={dates.created}>{formatDate(dates.created, language)}</time>
                  {dates.updated !== dates.created && (
                    <> · {t.lessonUpdated ?? "updated"} <time dateTime={dates.updated}>{formatDate(dates.updated, language)}</time></>
                  )}
                </span></span>
              )}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <SaveButton page={`/${trackPath}/${activeChapterId}`} title={currentChapter?.title ?? activeChapterId} label />
              <ModeToggle
                mode={mode}
                onChange={setMode}
                labels={{ read: ui.modeRead ?? "reading", focus: ui.modeFocus ?? "focus", title: ui.modeTitle ?? "Reading mode" }}
              />
            </div>
          </div>
        </header>

        {(!focusSteps || step === 0) && <BeforeYouStart ids={currentChapter?.requires} />}

        <div ref={stepAnchorRef} />
        {focusSteps && (
          <FocusProgress
            steps={steps}
            step={step}
            onPick={moveTo}
            introLabel={ui.focusIntro ?? "Introduction"}
            stepOf={(ui.focusStepOf ?? "{n} of {total}").replace("{n}", String(step + 1)).replace("{total}", String(steps.length))}
          />
        )}

        {/* Chapter body — larger type and looser leading for long-form reading */}
        <div
          ref={contentRef}
          className="lesson-body [&_article]:text-[1.06rem] [&_article]:leading-[1.8] [&_article>p]:!mt-6 [&_article>p]:max-w-[68ch]"
        >
          <ChapterBoundary resetKey={activeChapterId}>
            {lessonText
              ? <ChapterContent chapter={track.chapters[currentIndex]} t={lessonT} preload={track.chapters[currentIndex + 1]} />
              : <div className="min-h-[60vh]" aria-busy="true" />}
          </ChapterBoundary>

          {reference && lastStep && <ChapterFunctions reference={reference} names={chapterFns} />}
        </div>

        {focusSteps && (
          <FocusNav
            step={step}
            steps={steps}
            onGo={go}
            nextChapterTitle={nextChapter?.title}
            labels={{
              back: ui.focusBack ?? "back",
              next: ui.focusNext ?? "continue",
              nextChapter: ui.focusNextChapter ?? "next lesson",
              hintKeys: ui.focusHintKeys ?? "← → move between steps",
              hintSwipe: ui.focusHintSwipe ?? "swipe to move between steps",
            }}
          />
        )}

        {lastStep && activeChapterId && (
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <LessonComplete
            key={activeChapterId}
            done={done.has(activeChapterId)}
            onChange={finishOpen}
            ready={!!lessonText}
            stepped={focusSteps}
            labels={{
              mark: ui.lessonMarkDone ?? "Mark as complete",
              done: ui.lessonDone ?? "Lesson complete",
              undo: ui.lessonMarkUndo ?? "mark as not done",
            }}
          />
          <ReportLink page={reportPage} />
          </div>
        )}

        {/* In focus mode the pager appears only when the track ends here */}
        {(!focusSteps || (lastStep && !nextChapter)) && (
          <>
          <ChapterPager
            prev={shownChapters[currentIndex - 1]}
            next={shownChapters[currentIndex + 1]}
            trackDone={shownChapters.every((c) => done.has(c.id))}
            onSelect={setActiveChapterId}
            chapterHref={(id) => chapterHref(trackPath, id, urlLang)}
            labels={{
              prev: ui.lessonPrevShort ?? "previous",
              next: ui.lessonNextShort ?? "next",
              done: ui.lessonTrackDone ?? "track complete",
              last: ui.lessonTrackLast ?? "last lesson of the track",
              backToTracks: ui.lessonAllTracks ?? "All tracks",
            }}
          />
          <SupportNote
            text={ui.lessonSupport ?? "These lessons are free. If one helped you, a coffee helps keep them coming."}
            link={ui.lessonSupportLink ?? "support on Ko-fi"}
          />
          </>
        )}
        </div>
      </DocsLayout>
    </LessonLookContext.Provider>
    </PrereqProvider>
    </ReferenceProvider>
  );
}
