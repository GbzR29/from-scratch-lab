// src/lib/search/match.ts
// Ranks the search index against what was typed. Accents and case are ignored
// ("funcao" finds "função"); every word typed must appear somewhere in the
// entry, except filler and intent words ("como", "um", "criar", "how", "make"),
// which only add to the score; hits in the title count most, then a track's
// keywords, then the place, then a lesson's sections, then the description. A
// lesson found by a section leads to that section. On a tie an experience comes
// first, then a lesson, then the simulator made from it.

import type { SearchDoc } from "./types";

export interface SearchHit {
  doc: SearchDoc;
  score: number;
  /** The section that matched, when the title did not: its place in doc.h. */
  section?: number;
}

/** "Função Afim" → "funcao afim". */
export function fold(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Does `word` start a word inside `text` (both folded)? */
function startsWord(text: string, word: string): boolean {
  let i = text.indexOf(word);
  while (i >= 0) {
    if (i === 0 || !/[a-z0-9]/.test(text[i - 1])) return true;
    i = text.indexOf(word, i + 1);
  }
  return false;
}

// Words that never decide whether an entry matches: "como criar um jogo" is a
// search for "jogo". A query made only of them still uses them all.
const FILLER = new Set(fold(
  "a an the of to in on for and or with my i is it what how do does can " +
  "make create build write learn start begin making creating building learning " +
  "o os um uma uns umas de do da dos das no na nos nas em para pra por e ou com meu minha eu que como " +
  "criar fazer construir escrever aprender comecar começar quero sobre",
).split(" "));

// The folded text of each entry, made once per index and language
type Folded = { title: string; place: string; desc: string; kw: string; heads: string[] };
const cache = new WeakMap<SearchDoc, Folded[]>();

function folded(doc: SearchDoc, li: 0 | 1): Folded {
  let pair = cache.get(doc);
  if (!pair) {
    const make = (l: 0 | 1): Folded => ({
      // A lesson matches in both languages, so a PT reader typing an English term still finds it
      title: fold(`${doc.t[l]} ${l === 1 && doc.t[0] !== doc.t[1] ? doc.t[0] : ""}`),
      place: fold(doc.s?.[l] ?? ""),
      desc: fold(doc.d?.[l] ?? ""),
      kw: fold(l === 1 ? `${doc.w?.[1] ?? ""} ${doc.w?.[0] ?? ""}` : doc.w?.[0] ?? ""),
      heads: (doc.h ?? []).map(([, en, pt]) => fold(l === 1 && pt !== en ? `${pt} ${en}` : en)),
    });
    pair = [make(0), make(1)];
    cache.set(doc, pair);
  }
  return pair[li];
}

const KIND_BONUS: Record<SearchDoc["k"], number> = { track: 30, explore: 5, lesson: 0, sim: -1, ref: -4 };

export function search(index: SearchDoc[], query: string, lang: "en" | "pt", limit = 40): SearchHit[] {
  const q = fold(query.trim());
  if (!q) return [];
  const typed = q.split(/\s+/).filter(Boolean);
  const required = typed.filter((w) => !FILLER.has(w));
  const words = required.length ? required : typed;
  const extra = required.length ? typed.filter((w) => FILLER.has(w)) : [];
  const li = lang === "pt" ? 1 : 0;
  const hits: SearchHit[] = [];

  for (const doc of index) {
    const f = folded(doc, li);
    let score = 0;
    let all = true;
    // The section with most of the typed words
    let section = -1, most = 0;
    f.heads.forEach((h, i) => {
      const n = words.filter((w) => startsWord(h, w)).length;
      if (n > most) { most = n; section = i; }
    });
    const head = f.heads[section] ?? "";
    let inTitle = true;
    for (const w of words) {
      if (!f.title.includes(w)) inTitle = false;
      // The word's stem, so plurals and endings still match ("funcao" → "funcoes", "afim" → "afins")
      const stem = w.length >= 4 ? w.slice(0, Math.max(3, w.length - 2)) : "";
      if (startsWord(f.title, w)) score += 20;
      else if (f.title.includes(w)) score += 10;
      else if (startsWord(f.kw, w)) score += 12;
      else if (startsWord(f.place, w)) score += 7;
      else if (startsWord(head, w)) score += 6;
      else if (f.desc.includes(w) || f.place.includes(w)) score += 2;
      else if (stem && startsWord(f.title, stem)) score += 8;
      else if (stem && startsWord(f.kw, stem)) score += 6;
      else if (stem && (startsWord(f.place, stem) || startsWord(f.desc, stem))) score += 1;
      else { all = false; break; }
    }
    if (!all) continue;
    for (const w of extra) if (startsWord(f.title, w) || startsWord(f.kw, w)) score += 2;
    if (f.title.startsWith(q)) score += 40;
    else if (f.title.includes(q)) score += 15;
    if (doc.k === "ref" && f.title.replace("*", "").trim() === q) score += 60;
    hits.push({ doc, score: score + KIND_BONUS[doc.k], section: !inTitle && section >= 0 ? section : undefined });
  }

  hits.sort((a, b) => b.score - a.score || (a.doc.n ?? 0) - (b.doc.n ?? 0));
  return hits.slice(0, limit);
}
