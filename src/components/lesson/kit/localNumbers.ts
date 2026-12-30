"use client";

// ── Numbers of the figures in Portuguese ──────────────────────────────────────
// Figures format their numbers with a dot (f2, toFixed), and the same strings go
// into SVG paths and generated code, so the formatting itself stays as it is.
// Here the text a figure shows is rewritten on Portuguese pages: 0.5 becomes 0,5
// and (0.5, 2) becomes (0,5; 2) (lib/tracks/decimals.ts). Code is left alone:
// pre, code, text fields, KaTeX (texLocal.ts already did it) and whatever is
// inside data-code.

import { useLayoutEffect, type RefObject } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { decimalText } from "@/lib/tracks/decimals";

const SKIP = "pre, code, textarea, script, style, .katex, .whitespace-pre, [data-code]";

/** Rewrites the texts written side by side in `parent`: React splits "x = {x}, {y}" into several nodes. */
function rewrite(parent: Element) {
  let run: Text[] = [];
  const flush = () => {
    const text = run.map((n) => n.data).join("");
    const words = text.match(/\p{L}{3,}/gu)?.length ?? 0;
    const out = /\d/.test(text) ? decimalText(text, words > 8 || (words > 0 && parent.tagName === "P")) : text;
    // The same length, so each node takes back its own part
    if (out !== text) {
      let at = 0;
      for (const n of run) {
        const part = out.slice(at, at += n.length);
        if (part !== n.data) n.data = part;
      }
    }
    run = [];
  };
  for (const node of parent.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) run.push(node as Text);
    else if (node.nodeType === Node.ELEMENT_NODE) flush();
  }
  flush();
}

/** Keeps the numbers written inside `root` in the notation of the page's language. */
export function useLocalNumbers(root: RefObject<HTMLElement | null>, mounted = true) {
  const { language } = useLanguage();
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !mounted || language !== "pt") return;
    const visit = (parents: Set<Element>) => {
      for (const p of parents) if (!p.closest(SKIP)) rewrite(p);
    };
    const parentsIn = (node: Node, into: Set<Element>) => {
      if (node.nodeType === Node.TEXT_NODE) { if (node.parentElement) into.add(node.parentElement); return; }
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) if (walker.currentNode.parentElement) into.add(walker.currentNode.parentElement);
    };
    const first = new Set<Element>();
    parentsIn(el, first);
    visit(first);
    // Runs before the next paint, so a dot is never seen
    const observer = new MutationObserver((records) => {
      const parents = new Set<Element>();
      for (const r of records) {
        if (r.type === "characterData") parentsIn(r.target, parents);
        else r.addedNodes.forEach((n) => parentsIn(n, parents));
      }
      visit(parents);
      observer.takeRecords();                // its own changes
    });
    observer.observe(el, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [root, language, mounted]);
}

/** Whole numbers in groups of three: 1,048,576; in Portuguese 1 048 576, as in the formulas. */
export function useGrouped() {
  const { language } = useLanguage();
  return (n: number) => {
    const text = n.toLocaleString("en-US");
    return language === "pt" ? text.replaceAll(",", "\u00a0") : text;
  };
}
