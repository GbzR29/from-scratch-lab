// ── /explore/<id>, server side ───────────────────────────────────────────────
// Shared by app/(en)/explore/<id> and app/pt/explore/<id>, which bring the component.

import type { ReactNode } from "react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { IN_LANGUAGE, pageMeta, PROVIDER, SITE_NAME } from "@/lib/tracks/seo";
import { chapterHref, exploreHref, SITE_URL, type UrlLang } from "@/lib/tracks/urls";
import { EXPERIENCES, type ExperienceId } from "./experiences";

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
