// ── A report as a GitHub issue ────────────────────────────────────────────────
// Readers are strangers and the issue may be public, so their words go inside
// code fences: there, @names notify nobody and links and images stay plain text.

import { SITE_URL } from "@/lib/tracks/urls";
import { MAX_TEXT, type Report } from "./issue";

const oneLine = (s: string, max: number) => s.replace(/[\s`]+/g, " ").trim().slice(0, max);

/** A code fence longer than any run of backticks inside it, so the text cannot close it. */
export function fence(text: string): string {
  const longest = Math.max(2, ...[...text.matchAll(/`+/g)].map((m) => m[0].length));
  const ticks = "`".repeat(longest + 1);
  return `${ticks}text\n${text}\n${ticks}`;
}

/** Checks what arrived; null when it is not a report from the form. */
export function parseReport(data: unknown): Report | null {
  if (typeof data !== "object" || data === null) return null;
  const d = data as Record<string, unknown>;
  const text = (key: string, max: number) => (typeof d[key] === "string" ? (d[key] as string).trim().slice(0, max) : "");
  const report: Report = {
    place: text("place", 80), title: oneLine(text("title", 200), 200), path: text("path", 600), section: oneLine(text("section", 200), 200),
    wrong: text("wrong", MAX_TEXT), right: text("right", MAX_TEXT), browser: oneLine(text("browser", 300), 300),
    lang: d.lang === "pt" ? "pt" : "en", trap: text("trap", 100),
  };
  if (report.wrong.length < 5 || !/^[\w+\-./]+$/.test(report.place) || !/^\/(?!\/)[^\s<>()`]*$/.test(report.path)) return null;
  return report;
}

export function toIssue(r: Report): { title: string; body: string } {
  const start = oneLine(r.wrong, 71);
  return {
    title: `${r.place}: ${start.length > 70 ? `${start.slice(0, 69)}…` : start}`,
    body: [
      `**Page:** \`${r.title || r.place}\` (${r.lang})`,
      `**Address:** ${SITE_URL}${r.path}`,
      r.section && `**Section:** \`${r.section}\``,
      `\n### What is wrong\n\n${fence(r.wrong)}`,
      r.right && `\n### What it should be\n\n${fence(r.right)}`,
      r.browser && `\n**Browser:** \`${r.browser}\``,
    ].filter(Boolean).join("\n"),
  };
}
