"use client";

import { useMemo, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, Choice, Figure, Row, Slider, useVisible } from "@/components/lesson/kit/figure";
import { finalImage, noise, readIcons } from "./model";
import { ICONS_URL, ModelStatus, Pixels, iconNames, oneHot, useModel } from "./parts";

// ── What this figure shows ────────────────────────────────────────────────────
// Twelve seeds, twice: 256 pixels drawn at random, which never look like
// anything, and what the trained model makes of the same random numbers.

const COUNT = 12;

export function SeedGridFigure({ t }: { t?: TrackTranslations }) {
  const vis = useVisible<HTMLDivElement>();
  const loaded = useModel(ICONS_URL, readIcons, vis.on);
  const [mode, setMode] = useState<"random" | "model">("random");
  const [cls, setCls] = useState<"0" | "1" | "2">("1");
  const [first, setFirst] = useState(0);
  const L = (k: string, en: string) => tx(t, `figGenSeed_${k}`, en);
  const names = iconNames(t);
  const net = loaded.model;

  const images = useMemo(() => Array.from({ length: COUNT }, (_, i) => {
    const seed = first + i;
    if (mode === "random") return noise(seed, 256).map((v) => 0.5 + v / 3);
    return net && finalImage(net, { cond: oneHot(Number(cls)), seed });
  }), [mode, cls, first, net]);

  return (
    <Figure
      title={L("title", "The same random numbers, without and with a model")}
      head={<Choice value={mode} onChange={setMode} options={[["random", L("random", "random pixels")], ["model", L("model", "trained model")]] as const} />}
      controls={<>
        <Slider label={L("first", "first seed")} value={first} min={0} max={999} step={1} onChange={setFirst} fmt={(v) => `${v}`} />
        <Row>
          {names.map((name, c) => (
            <Btn key={c} active={mode === "model" && cls === String(c)} onClick={() => { setCls(String(c) as "0"); setMode("model"); }}>{name}</Btn>
          ))}
          <Btn onClick={() => setFirst((s) => (s + COUNT) % 1000)}>{L("next", "next 12 seeds")}</Btn>
        </Row>
      </>}
      note={L("note", "Each square is a 16 × 16 image, and the number under it is its seed. With random pixels you can press \"next 12 seeds\" for the rest of your life and never see a planet. Switch to the trained model: it receives exactly the same random numbers and turns every one of them into a drawing. Go back to a seed and the same drawing returns, down to the last pixel. The network has 83 072 parameters and runs here, in your browser.")}
    >
      <div ref={vis.ref} className="p-4">
        <div className="mx-auto grid max-w-[560px] grid-cols-4 gap-2 sm:grid-cols-6">
          {images.map((data, i) => (
            <div key={i}>
              <Pixels data={data} label={`${mode === "random" ? L("random", "random pixels") : names[Number(cls)]}, seed ${first + i}`} />
              <p className="mt-1 text-center font-mono text-[10px] text-[var(--text-muted)]">{first + i}</p>
            </div>
          ))}
        </div>
      </div>
      {mode === "model" && <ModelStatus loaded={loaded} t={t} />}
    </Figure>
  );
}
