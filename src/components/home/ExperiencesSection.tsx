"use client";

// ── One-minute experiences (sheet 04) ────────────────────────────────────────
// One in front, across the sheet, and the other entries of lib/explore/experiences
// under it. Its picture is a still frame; under a mouse the real simulation runs in
// its place. Styles: .hm-xp … in src/styles/home.css.

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ExploreCard } from "@/components/explore/ExploreCard";
import type { Stage } from "@/components/explore/chaos/stage";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { EXPERIENCES, type ExperienceId } from "@/lib/explore/experiences";
import { exploreHref } from "@/lib/tracks/urls";

const FRONT: ExperienceId = "chaos";
const OTHERS = (Object.keys(EXPERIENCES) as ExperienceId[]).filter((id) => id !== FRONT);

/** Starts up to 0.02 rad apart, not the experience's 10⁻⁶: a passing mouse does not wait ten seconds for them to part. */
const CROWD = 240, SPREAD = 0.02;

/** The pendulums of /explore/chaos, dropped as soon as it is mounted. */
function Pendulums({ onReady }: { onReady: () => void }) {
  const trails = useRef<HTMLCanvasElement>(null), arms = useRef<HTMLCanvasElement>(null);
  const ready = useRef(onReady);
  useEffect(() => {
    let stage: Stage | null = null, alive = true;
    const none = () => {};
    import("@/components/explore/chaos/stage").then(({ createStage }) => {
      if (!alive) return;
      stage = createStage(trails.current!, arms.current!, { tick: none, parted: none, pose: none, tips: none }, true);   // true: no slow motion as they part
      stage.run(CROWD, SPREAD);
      ready.current();
    }, none);                                             // offline: the still frame stays
    return () => { alive = false; stage?.destroy(); };
  }, []);
  return <><canvas ref={trails} /><canvas ref={arms} /></>;
}

export default function ExperiencesSection({ start }: { start: string }) {
  const lang = useLanguage().language === "pt" ? "pt" : "en";
  const href = exploreHref(FRONT, useUrlLang());
  const text = EXPERIENCES[FRONT].text[lang];
  const [over, setOver] = useState(false), [live, setLive] = useState(false);

  return (
    <>
      <Link className="hm-xp" href={href}
        onPointerEnter={(e) => setOver(e.pointerType === "mouse" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)}
        onPointerLeave={() => { setOver(false); setLive(false); }}>
        <span className="hm-xp-pic" data-live={live || undefined} aria-hidden="true">
          <Image src="/explore/chaos-wide.webp" alt="" width={1720} height={748} sizes="(max-width: 1200px) 100vw, 1152px" />
          {over && <Pendulums onReady={() => setLive(true)} />}
        </span>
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
