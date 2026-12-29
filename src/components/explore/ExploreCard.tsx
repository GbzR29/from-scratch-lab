"use client";

// ── Way into an experience ───────────────────────────────────────────────────
// A wide link with a real frame of it (public/explore/<id>.webp) that comes alive under
// the mouse (LivePicture), on the home page and in the lesson. Takes the colours of the page around it. Styles: .xc in
// src/styles/exploreCard.css; .xc-row puts several side by side.

import "@/styles/exploreCard.css";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { EXPERIENCES, EXPLORE_TEXT, type ExperienceId } from "@/lib/explore/experiences";
import { exploreHref } from "@/lib/tracks/urls";
import { LivePicture } from "./LivePicture";

export function ExploreCard({ id }: { id: ExperienceId }) {
  const lang = useLanguage().language === "pt" ? "pt" : "en";
  const text = EXPERIENCES[id].text[lang];
  return (
    <Link className="xc" href={exploreHref(id, useUrlLang())} data-wide>
      <LivePicture id={id} src={`/explore/${id}.webp`} alt="" width={880} height={495} sizes="(max-width: 700px) 100vw, 480px" />
      <span>
        <small>{text.kicker ?? EXPLORE_TEXT[lang].cardKicker}</small>
        <b>{text.name}</b>
        <span>{text.cardText}</span>
        <i aria-hidden="true">→</i>
      </span>
    </Link>
  );
}
