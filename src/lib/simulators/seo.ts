// src/lib/simulators/seo.ts
// Head tags and structured data for /simulators and /simulators/<id>, in
// English and Portuguese (canonical + hreflang through pageMeta).

import type { Metadata } from "next";
import { SITE_NAME, IN_LANGUAGE, PROVIDER, breadcrumbs, chapterTitle, pageMeta, trackInfo } from "@/lib/tracks/seo";
import { getTrack } from "@/lib/tracks";
import { SITE_URL, chapterHref, homeHref, simulatorHref, simulatorsHref, type UrlLang } from "@/lib/tracks/urls";
import { SIMULATORS, type Simulator } from "./catalog";
import { SIM_TEXT } from "./text";

/** The lesson a simulator comes from, titled in the language. */
export function simulatorLesson(sim: Simulator, lang: UrlLang) {
  const info = trackInfo(sim.track);
  const chapter = getTrack(sim.track)?.chapters.find((c) => c.id === sim.chapter);
  if (!info || !chapter) return undefined;
  return { title: chapterTitle(info.id, chapter, lang), href: chapterHref(sim.track, sim.chapter, lang), info };
}

const names = (lang: UrlLang) => SIMULATORS.map((s) => s.name[lang]).join(", ");

export function simulatorsMetadata(lang: UrlLang): Metadata {
  const c = SIM_TEXT[lang];
  return pageMeta(`${c.seoIndexTitle} | ${SITE_NAME}`, c.seoIndexDesc(names(lang)), simulatorsHref(), lang, "website");
}

export function simulatorMetadata(sim: Simulator, lang: UrlLang): Metadata {
  return pageMeta(`${sim.title[lang]} | ${SITE_NAME}`, sim.summary[lang], simulatorHref(sim.id), lang, "article");
}

export function simulatorsJsonLd(lang: UrlLang): object {
  const c = SIM_TEXT[lang];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: c.name,
        description: c.seoIndexDesc(names(lang)),
        url: SITE_URL + simulatorsHref(lang),
        inLanguage: IN_LANGUAGE[lang],
        isAccessibleForFree: true,
        publisher: PROVIDER,
        hasPart: SIMULATORS.map((s) => ({ "@type": "LearningResource", name: s.title[lang], url: SITE_URL + simulatorHref(s.id, lang) })),
      },
      breadcrumbs([
        { name: SITE_NAME, path: homeHref(lang) },
        { name: c.name, path: simulatorsHref(lang) },
      ]),
    ],
  };
}

export function simulatorJsonLd(sim: Simulator, lang: UrlLang): object {
  const c = SIM_TEXT[lang];
  const lesson = simulatorLesson(sim, lang);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        name: sim.title[lang],
        description: sim.summary[lang],
        url: SITE_URL + simulatorHref(sim.id, lang),
        inLanguage: IN_LANGUAGE[lang],
        isAccessibleForFree: true,
        learningResourceType: "simulation",
        interactivityType: "active",
        publisher: PROVIDER,
        isBasedOn: lesson ? { "@type": "LearningResource", name: lesson.title, url: SITE_URL + lesson.href } : undefined,
      },
      breadcrumbs([
        { name: SITE_NAME, path: homeHref(lang) },
        { name: c.name, path: simulatorsHref(lang) },
        { name: sim.name[lang], path: simulatorHref(sim.id, lang) },
      ]),
    ],
  };
}
