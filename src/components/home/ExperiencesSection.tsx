"use client";

// ── One-minute experiences ────────────────────────────────────────
// One in front, across the page, and the other entries of lib/explore/experiences
// under it. Its picture is a still frame that the real simulation takes over
// (LivePicture). Styles: .hm-xp … in src/styles/home.css.

import Link from "next/link";
import { ExploreCard } from "@/components/explore/ExploreCard";
import { LivePicture } from "@/components/explore/LivePicture";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { EXPERIENCES, type ExperienceId } from "@/lib/explore/experiences";
import { exploreHref } from "@/lib/tracks/urls";

const FRONT: ExperienceId = "chaos";
const OTHERS = (Object.keys(EXPERIENCES) as ExperienceId[]).filter((id) => id !== FRONT);

export default function ExperiencesSection({ start }: { start: string }) {
  const lang = useLanguage().language === "pt" ? "pt" : "en";
  const href = exploreHref(FRONT, useUrlLang());
  const text = EXPERIENCES[FRONT].text[lang];

  return (
    <>
      <Link className="hm-xp" href={href}>
        <LivePicture id={FRONT} crowd src="/explore/chaos-wide.webp" alt="" width={1720} height={748} sizes="(max-width: 1200px) 100vw, 1152px" />
        <span className="hm-xp-words">
          <b>{text.name}</b>
          <span>{text.cardText}</span>
          <i>{start} →</i>
        </span>
      </Link>
      <div className="xc-row">
        {OTHERS.map((id) => <ExploreCard key={id} id={id} />)}
      </div>
    </>
  );
}
