// ── "Report an error": what a report is ───────────────────────────────────────
// Shared by the window the reader fills in (components/lesson/ReportDialog.tsx)
// and by the route that sends it (app/api/report).

/** What the page knows about itself. */
export interface ReportPage {
  /** Short place name for the issue title: "OpenGL/picking". */
  place: string;
  /** The page's title, as the reader sees it. */
  title: string;
  /** The section being read, when it is known. */
  section?: { id: string; text: string };
  lang: "en" | "pt";
}

/** What is sent to /api/report. */
export interface Report {
  place: string;
  title: string;
  /** Path, query and #section on this site. */
  path: string;
  section: string;
  wrong: string;
  right: string;
  /** The browser's user agent, or "" when the reader left it out. */
  browser: string;
  lang: "en" | "pt";
  /** A field people do not see; programs that fill in every field give themselves away. */
  trap: string;
}

export const MAX_TEXT = 4000;

/**
 * The address to report: a figure's shared settings stay (they show the problem)
 * and tracking parameters go. The #section is the one chosen, not the one the
 * reader arrived at. `settings`: what the figures have now, to put in the address too.
 */
export function pagePath(href: string, sectionId = "", settings: Record<string, string> = {}): string {
  const url = new URL(href);
  for (const key of [...url.searchParams.keys()]) if (/^(utm_|fbclid$|gclid$)/.test(key)) url.searchParams.delete(key);
  for (const [id, value] of Object.entries(settings)) url.searchParams.set(id, value);
  url.hash = sectionId;
  return url.pathname + url.search + url.hash;
}

/**
 * The way out when sending fails: a new-issue page on GitHub with the text filled
 * in. No labels in the address: GitHub refuses it when the reader may not set them.
 */
export function newIssueHref(title: string, body: string): string {
  return `https://github.com/GbzR29/from-scratch-lab/issues/new?${new URLSearchParams({ title, body })}`;
}
