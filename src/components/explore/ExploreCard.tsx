"use client";

// ── Way into an experience ───────────────────────────────────────────────────
// A wide link with a real frame of it, on the home page and in the lesson. Takes the
// colours of the page around it. Styles: .xc in src/styles/exploreCard.css.

import "@/styles/exploreCard.css";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { CHAOS_TEXT } from "@/lib/explore/chaosText";
import { exploreHref } from "@/lib/tracks/urls";

export function ChaosCard() {
  const text = CHAOS_TEXT[useLanguage().language === "pt" ? "pt" : "en"];
  return (
    <Link className="xc" href={exploreHref("chaos", useUrlLang())} data-wide>
      <Image src="/explore/chaos.webp" alt="" width={880} height={495} sizes="(max-width: 700px) 100vw, 480px" />
      <span>
        <small>{text.cardKicker}</small>
        <b>{text.name}</b>
        <span>{text.cardText}</span>
        <i aria-hidden="true">→</i>
      </span>
    </Link>
  );
}
