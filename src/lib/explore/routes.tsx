// ── /explore and /explore/<id>, server side ──────────────────────────────────
// Shared by app/(en)/explore and app/pt/explore; the <id> pages bring their component.

import type { ReactNode } from "react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import ExploreIndex from "@/components/explore/ExploreIndex";
import { breadcrumbs, IN_LANGUAGE, pageMeta, PROVIDER, SITE_NAME } from "@/lib/tracks/seo";
import { chapterHref, exploreHref, exploreIndexHref, homeHref, SITE_URL, type UrlLang } from "@/lib/tracks/urls";
import { EXPERIENCES, EXPLORE_TEXT, type ExperienceId } from "./experiences";

const IDS = Object.keys(EXPERIENCES) as ExperienceId[];
const indexDesc = (lang: UrlLang) => EXPLORE_TEXT[lang].seoDesc(IDS.map((id) => EXPERIENCES[id].text[lang].name).join(" · "));

export function exploreIndexMetadata(lang: UrlLang): Metadata {
  return pageMeta(`${EXPLORE_TEXT[lang].seoTitle} | ${SITE_NAME}`, indexDesc(lang), exploreIndexHref(), lang, "website");
}

export function ExploreIndexRoute({ lang }: { lang: UrlLang }) {
  const { name } = EXPLORE_TEXT[lang];
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CollectionPage",
            name,
            description: indexDesc(lang),
            url: SITE_URL + exploreIndexHref(lang),
            inLanguage: IN_LANGUAGE[lang],
            isAccessibleForFree: true,
            publisher: PROVIDER,
            hasPart: IDS.map((id) => ({ "@type": "LearningResource", name: EXPERIENCES[id].text[lang].name, url: SITE_URL + exploreHref(id, lang) })),
          },
          breadcrumbs([{ name: SITE_NAME, path: homeHref(lang) }, { name, path: exploreIndexHref(lang) }]),
        ],
      }} />
      <ExploreIndex />
    </>
  );
}

export function exploreMetadata(id: ExperienceId, lang: UrlLang): Metadata {
  const c = EXPERIENCES[id].text[lang];
  return pageMeta(`${c.seoTitle} | ${SITE_NAME}`, c.seoDesc, exploreHref(id), lang, "article");
}

export function ExploreRoute({ id, lang, children }: { id: ExperienceId; lang: UrlLang; children: ReactNode }) {
  const { text, lesson } = EXPERIENCES[id];
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "LearningResource",
        name: text[lang].name,
        description: text[lang].seoDesc,
        url: SITE_URL + exploreHref(id, lang),
        inLanguage: IN_LANGUAGE[lang],
        isAccessibleForFree: true,
        learningResourceType: "simulation",
        interactivityType: "active",
        publisher: PROVIDER,
        isBasedOn: SITE_URL + chapterHref(lesson.track, lesson.chapter, lang),
      }} />
      {children}
    </>
  );
}
