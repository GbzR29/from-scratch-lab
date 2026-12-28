// ── /explore/chaos, server side ──────────────────────────────────────────────
// Shared by app/(en)/explore/chaos and app/pt/explore/chaos.

import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import ChaosExperience from "@/components/explore/chaos/ChaosExperience";
import { IN_LANGUAGE, pageMeta, PROVIDER, SITE_NAME } from "@/lib/tracks/seo";
import { chapterHref, exploreHref, SITE_URL, type UrlLang } from "@/lib/tracks/urls";
import { CHAOS_TEXT } from "./chaosText";

export function chaosMetadata(lang: UrlLang): Metadata {
  const c = CHAOS_TEXT[lang];
  return pageMeta(`${c.seoTitle} | ${SITE_NAME}`, c.seoDesc, exploreHref("chaos"), lang, "article");
}

export function ChaosRoute(lang: UrlLang) {
  const c = CHAOS_TEXT[lang];
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "LearningResource",
        name: c.name,
        description: c.seoDesc,
        url: SITE_URL + exploreHref("chaos", lang),
        inLanguage: IN_LANGUAGE[lang],
        isAccessibleForFree: true,
        learningResourceType: "simulation",
        interactivityType: "active",
        publisher: PROVIDER,
        isBasedOn: SITE_URL + chapterHref("Physics", "chaos", lang),
      }} />
      <ChaosExperience />
    </>
  );
}
