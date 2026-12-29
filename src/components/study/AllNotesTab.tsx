"use client";

// ── All notes: every page with notes or drawings, and the backup file ────────

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { pathInLang } from "@/lib/tracks/urls";
import { readStored, storedKeys, writeStored } from "@/lib/study/store";
import { mergeSaved, parseSaved, SAVED_KEY } from "@/lib/study/saved";
import { hrefOfPage, isBlank, makeBackup, mergePage, PAGE_KEY, parsePage, readBackup, type NotePage } from "@/lib/study/notebook";
import { dayOf } from "@/lib/study/timer";
import { download, useSaved } from "./useStudy";

const readAll = (): [string, NotePage][] =>
  storedKeys(PAGE_KEY)
    .map((k): [string, NotePage] => [k.slice(PAGE_KEY.length), readStored(k, parsePage)])
    .filter(([, p]) => !isBlank(p))
    .sort((a, b) => b[1].at - a[1].at);

export function AllNotesTab({ current, onLeave }: { current: string; onLeave: () => void }) {
  const text = useStudyText();
  const lang = useUrlLang();
  const [pages, setPages] = useState<[string, NotePage][]>([]);
  const [saved] = useSaved();
  const [message, setMessage] = useState("");
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => setPages(readAll()), []);

  const remove = (page: string, title: string) => {
    if (!window.confirm(text.removeSure.replace("{title}", title))) return;
    writeStored(PAGE_KEY + page, null);
    setPages(readAll());
  };

  const restore = async (f: File) => {
    const found = readBackup(await f.text());
    if (!found) { setMessage(text.restoreBad); return; }
    const entries = Object.entries(found.pages);
    for (const [page, p] of entries) writeStored(PAGE_KEY + page, mergePage(readStored(PAGE_KEY + page, parsePage), p));
    if (found.saved.length) writeStored(SAVED_KEY, mergeSaved(readStored(SAVED_KEY, parseSaved), found.saved));
    setPages(readAll());
    setMessage(text.restored.replace("{n}", String(entries.length)).replace("{s}", String(found.saved.length)));
  };

  return (
    <div className="st-all">
      {pages.length === 0 ? <p>{text.none}</p> : (
        <ul>
          {pages.map(([page, p]) => {
            const href = hrefOfPage(page), title = p.title || page;
            const drawn = p.sheets.filter((s) => s.length).length;
            return (
              <li key={page}>
                <Link href={pathInLang(href, lang) ?? href} onClick={onLeave} aria-current={page === current ? "page" : undefined}>
                  <b>{title}</b>
                  {p.note.trim() && <span>{p.note.trim().slice(0, 140)}</span>}
                  {drawn > 0 && <small>{drawn === 1 ? text.hasSheet : text.hasSheets.replace("{n}", String(drawn))}</small>}
                </Link>
                <button type="button" className="st-link" aria-label={`${text.remove}: ${title}`} onClick={() => remove(page, title)}>{text.remove}</button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="st-row">
        <button
          type="button"
          className="st-btn"
          disabled={pages.length === 0 && saved.length === 0}
          onClick={() => download(`from-scratch-lab-${dayOf(Date.now())}.json`, new Blob([JSON.stringify(makeBackup(Object.fromEntries(pages), saved))], { type: "application/json" }))}
        >
          {text.backup}
        </button>
        <button type="button" className="st-btn" onClick={() => file.current?.click()}>{text.restore}</button>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";                      // so the same file can be picked again
          if (f) void restore(f);
        }} />
      </div>
      {message && <p role="status">{message}</p>}
      <p className="st-dim">{text.backupHint}</p>
    </div>
  );
}
