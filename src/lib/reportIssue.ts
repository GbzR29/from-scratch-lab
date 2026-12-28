// ── "Report an error" ─────────────────────────────────────────────────────────
// A new-issue address on GitHub with the title and the text already filled in.
// The reader sees and edits everything there before sending, and issues are
// public, so only facts about the page go in. No labels in the address: GitHub
// answers 404 when the reader is not allowed to set them.

const NEW_ISSUE = "https://github.com/GbzR29/from-scratch-lab/issues/new";

export interface Report {
  /** Short place name for the issue title: "OpenGL/picking". */
  place: string;
  /** The page's title, as the reader sees it. */
  title: string;
  /** Full address of the page. */
  url: string;
  /** The section being read, when it is known. */
  section?: { id: string; text: string };
  lang: "en" | "pt";
}

const TEXT = {
  en: {
    page: "Page", address: "Address", section: "Section", which: "(which part of the page?)",
    wrong: "What is wrong", right: "What it should be, if you know",
    figure: "If a figure misbehaves: browser and device",
  },
  pt: {
    page: "Página", address: "Endereço", section: "Seção", which: "(em que parte da página?)",
    wrong: "O que está errado", right: "Como deveria ser, se você souber",
    figure: "Se uma figura não funciona direito: navegador e aparelho",
  },
};

export function reportHref({ place, title, url, section, lang }: Report): string {
  const w = TEXT[lang];
  const body = [
    `**${w.page}:** ${title}`,
    `**${w.address}:** ${url}`,
    `**${w.section}:** ${section?.text ?? w.which}`,
    ...[w.wrong, w.right, w.figure].map((q) => `\n### ${q}\n\n`),
  ].join("\n");
  return `${NEW_ISSUE}?${new URLSearchParams({ title: `${place}: `, body })}`;
}

/**
 * The address to report: a figure's shared settings stay (they show the problem)
 * and tracking parameters go. The #section is the one being read, not the one the
 * reader arrived at.
 */
export function pageAddress(href: string, sectionId = ""): string {
  const url = new URL(href);
  for (const key of [...url.searchParams.keys()]) if (/^(utm_|fbclid$|gclid$)/.test(key)) url.searchParams.delete(key);
  url.hash = sectionId;
  return url.toString();
}
