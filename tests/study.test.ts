// ── Continue where you stopped, notebook and timer ───────────────────────────

import assert from "node:assert/strict";
import { test } from "node:test";
import { lastLessonHref, mergeLastLesson, resumeIndex, type LastLesson } from "@/lib/tracks/progress";
import { EMPTY_PAGE, hrefOfPage, makeBackup, mergePage, pageOf, parsePage, readBackup, withSheet } from "@/lib/study/notebook";
import { addPoint, eraseAlong, SHEET_H, SHEET_W, touches } from "@/lib/study/board";
import { clampWidth, DEFAULT_SIZE, parseSize } from "@/lib/study/panel";
import { mergeSaved, parseSaved, toggleSaved } from "@/lib/study/saved";
import { fitView, MAX_ZOOM, panBy, zoomAt } from "@/lib/study/view";
import { elapsed, isOver, isRunning, NEW_TIMER, parseTimer, pause, readout, roundsToday, setMode, settle, start } from "@/lib/study/timer";

const MIN = 60_000;
const T0 = new Date(2026, 11, 28, 10, 0).getTime();

test("continue: opening the lesson again does not send the reader back to its start", () => {
  const left: LastLesson = { track: "Physics", chapter: "chaos", section: "small-differences", sectionTitle: "Pequenas diferenças" };
  const opened = mergeLastLesson(left, { track: "Physics", chapter: "chaos", title: "Chaos", number: 31 });
  assert.equal(opened.section, "small-differences");
  assert.equal(opened.title, "Chaos");
  assert.equal(lastLessonHref(opened), "/Physics/chaos#small-differences");
  assert.equal(lastLessonHref(opened, "pt"), "/pt/Physics/chaos#small-differences");
});

test("continue: another lesson, or going back to the start, forgets the section", () => {
  const left: LastLesson = { track: "Physics", chapter: "chaos", section: "small-differences" };
  assert.equal(mergeLastLesson(left, { track: "Physics", chapter: "waves" }).section, undefined);
  assert.equal(lastLessonHref(mergeLastLesson(left, { ...left, section: "" })), "/Physics/chaos");
  // what was stored before sections existed
  assert.equal(lastLessonHref({ track: "C++", chapter: "intro" }), "/C%2B%2B/intro");
});

test("timer: counts from the clock, through pauses, and never past the end", () => {
  let t = start(NEW_TIMER, T0);
  assert.equal(readout(t, T0), "25:00");
  t = pause(t, T0 + 10 * MIN);
  assert.equal(readout(t, T0 + 60 * MIN), "15:00", "stopped while paused");
  t = start(t, T0 + 60 * MIN);
  assert.equal(readout(t, T0 + 70 * MIN), "05:00");
  assert.equal(elapsed(t, T0 + 500 * MIN), 25 * MIN);
});

test("timer: a finished pomodoro counts once, on the day it ended", () => {
  const t = start(NEW_TIMER, T0);
  assert.equal(settle(t, T0 + 24 * MIN), t);
  const done = settle(t, T0 + 40 * MIN);
  assert.ok(!isRunning(done) && isOver(done, T0 + 40 * MIN));
  assert.equal(settle(done, T0 + 41 * MIN), done);
  assert.equal(roundsToday(done, T0 + 41 * MIN), 1);
  // the site was only opened again the next day
  assert.equal(roundsToday(settle(t, T0 + 24 * 60 * MIN), T0 + 24 * 60 * MIN), 0);
  assert.equal(readout(start(done, T0 + 50 * MIN), T0 + 50 * MIN), "25:00", "starting again starts over");
});

test("timer: changing clocks keeps the other one where it was", () => {
  const watch = start(setMode(NEW_TIMER, "watch", T0), T0);
  const focus = setMode(watch, "focus", T0 + 61 * MIN);
  assert.ok(!isRunning(focus));
  assert.equal(readout(setMode(focus, "watch", T0 + 90 * MIN), T0 + 90 * MIN), "1:01:00");
  assert.deepEqual(parseTimer(JSON.parse(JSON.stringify(watch))), watch);
  assert.deepEqual(parseTimer({ mode: "x", minutes: { focus: -1 } }), NEW_TIMER);
});

test("notebook: one page for every language of a lesson", () => {
  assert.equal(pageOf("/pt/C%2B%2B/intro"), "/C++/intro");
  assert.equal(pageOf("/C++/intro/"), "/C++/intro");
  assert.equal(hrefOfPage("/C++/intro"), "/C%2B%2B/intro");
});

test("notebook: a backup brings everything back and never overwrites", () => {
  const stroke = { c: 1, w: 4, p: [0, 0, 10, 10] };
  const saved = { title: "Chaos", note: "from the laptop", sheets: [[stroke]], at: 5 };
  const back = readBackup(JSON.stringify(makeBackup({ "/Physics/chaos": saved })))!.pages["/Physics/chaos"];
  assert.deepEqual(back, saved);
  assert.deepEqual(mergePage(EMPTY_PAGE, back), saved);
  const both = mergePage({ title: "Chaos", note: "from the phone", sheets: [], at: 9 }, back);
  assert.match(both.note, /phone[\s\S]*laptop/);
  assert.deepEqual(mergePage(both, back), both, "importing twice changes nothing");
  assert.equal(readBackup("{}"), null);
  assert.equal(readBackup("not json"), null);
  assert.deepEqual(parsePage({ sheets: [[{ p: ["x", 1] }, stroke], 3] }).sheets, [[stroke], []]);
});

test("board: blank sheets at the end go, the eraser takes what it touches", () => {
  const s = { c: 0, w: 4, p: [0, 0, 100, 0] };
  assert.equal(withSheet([[s], [s]], 1, []).length, 1);
  assert.deepEqual(withSheet([], 1, [s]), [[], [s]]);
  assert.ok(touches(s, 50, 10, 14), "between two points");
  assert.ok(!touches(s, 50, 40, 14));
  assert.equal(eraseAlong([s], 50, -80, 50, 80, 14).length, 0, "a fast gesture across it");
  const p: number[] = [];
  addPoint(p, 1, 1); addPoint(p, 2, 1); addPoint(p, 9.6, 1);
  assert.deepEqual(p, [1, 1, 10, 1]);
});

test("board: zoomed in, points keep a decimal", () => {
  const p: number[] = [];
  addPoint(p, 1.04, 1, 0.5); addPoint(p, 1.3, 1, 0.5); addPoint(p, 1.86, 1, 0.5);
  assert.deepEqual(p, [1, 1, 1.9, 1]);
});

test("board: opening a sheet shows all of it, whatever the shape of the panel", () => {
  const far = [{ c: 0, w: 4, p: [-500, 40, 2400, 1900] }];
  for (const [w, h] of [[368, 600], [1900, 880], [350, 200]]) {
    for (const { sheet, box } of [{ sheet: [], box: [0, 0, SHEET_W, SHEET_H] }, { sheet: far, box: [-502, 0, 2402, 1902] }]) {
      const v = fitView(w, h, sheet);
      assert.ok(v.x <= box[0] + 1e-6 && v.y <= box[1] + 1e-6, "top left");
      assert.ok(v.x + w / v.k >= box[2] - 1e-6 && v.y + h / v.k >= box[3] - 1e-6, "bottom right");
    }
  }
});

test("board: zooming keeps the point under the pointer, moving follows the hand", () => {
  const v = { x: 30, y: -20, k: 0.5 }, z = zoomAt(v, 200, 100, 3);
  assert.ok(Math.abs(200 / z.k + z.x - (200 / v.k + v.x)) < 1e-9);
  assert.ok(Math.abs(100 / z.k + z.y - (100 / v.k + v.y)) < 1e-9);
  assert.equal(zoomAt(v, 0, 0, 1e6).k, MAX_ZOOM);
  const p = panBy(v, 10, 0);
  assert.equal((100 - p.x) * p.k, (100 - v.x) * v.k + 10);
});

test("notebook size: always leaves an edge to drag back, and survives damaged data", () => {
  assert.equal(clampWidth(5000, 1400), 1310);
  assert.equal(clampWidth(10, 1400), 320);
  assert.deepEqual(parseSize(null), DEFAULT_SIZE);
  assert.deepEqual(parseSize({ w: "x", h: 9, split: NaN }), { ...DEFAULT_SIZE, h: 0.88 });
});

test("saved: newest first, once each, and carried by the backup", () => {
  let list = toggleSaved([], "/Physics", "Physics", 1);
  list = toggleSaved(list, "/C++/intro", "Intro", 2);
  assert.deepEqual(list.map((s) => s.page), ["/C++/intro", "/Physics"]);
  const back = readBackup(JSON.stringify(makeBackup({}, list)))!;
  assert.deepEqual(back.saved, list);
  assert.deepEqual(mergeSaved(list, back.saved), list, "importing twice changes nothing");
  assert.deepEqual(readBackup('{"app":"from-scratch-lab","version":1,"pages":{}}')!.saved, [], "a file from before bookmarks");
  assert.deepEqual(toggleSaved(list, "/C++/intro", "", 3).map((s) => s.page), ["/Physics"]);
  assert.deepEqual(parseSaved([{ page: 3 }, null, { page: "x" }]), []);
});

test("continue: the last lesson read, else the first unfinished one", () => {
  const chapters = [{ id: "a" }, { id: "b" }, { id: "c" }];
  assert.equal(resumeIndex(chapters, new Set()), null);
  assert.equal(resumeIndex(chapters, new Set(["a"])), 1);
  assert.equal(resumeIndex(chapters, new Set(["a"]), "c"), 2);
  assert.equal(resumeIndex(chapters, new Set(["a", "b", "c"]), "gone"), null);
});
