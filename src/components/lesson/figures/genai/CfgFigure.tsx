"use client";

import { useMemo, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, Choice, Figure, Readout, Row, Slider, f2, useVisible } from "@/components/lesson/kit/figure";
import { finalImage, readIcons, spread } from "./model";
import { ICONS_URL, ModelStatus, Pixels, iconNames, oneHot, useModel } from "./parts";

// ── What this figure shows ────────────────────────────────────────────────────
// Classifier-free guidance in the icon model: eight fixed seeds while the scale
// w goes from ignoring the class (0) to overdoing it (8).

export function CfgFigure({ t }: { t?: TrackTranslations }) {
  const vis = useVisible<HTMLDivElement>();
  const loaded = useModel(ICONS_URL, readIcons, vis.on);
  const [cls, setCls] = useState<"0" | "1" | "2">("1");
  const [w, setW] = useState(1.5);
  const L = (k: string, en: string) => tx(t, `figGenCfg_${k}`, en);
  const names = iconNames(t), net = loaded.model;
  const images = useMemo(() => net && Array.from({ length: 24 }, (_, seed) =>
    finalImage(net, { cond: oneHot(Number(cls)), seed, guidance: w })), [net, cls, w]);

  return (
    <Figure
      title={L("title", "Guidance scale: how loudly the condition speaks")}
      head={<Choice value={cls} onChange={setCls} options={names.map((n, c) => [String(c) as "0", n] as const)} />}
      controls={<>
        <Slider label={L("scale", "guidance w")} value={w} min={0} max={8} step={0.5} onChange={setW} fmt={(v) => v.toFixed(1)} />
        <Row>
          {[0, 1, 3, 8].map((v) => <Btn key={v} active={w === v} onClick={() => setW(v)}>w = {v}</Btn>)}
        </Row>
        <Row>
          <Readout>{L("spread", "difference between images")} {images ? f2(spread(images), 3) : "…"}</Readout>
        </Row>
      </>}
      note={L("note", "The same eight seeds every time. At w = 0 the class is ignored: the model draws whatever each seed suggests, sometimes a mixture that is no class at all. At w = 1 the class is used as it was trained. A little more makes the drawings firmer. Too much pushes the numbers past anything seen in training: with the planet at w = 8 the rings turn thick and hard, and the moon goes hollow. The readout measures 24 seeds: how much the images differ from each other.")}
    >
      <div ref={vis.ref} className="p-4">
        <div className="mx-auto grid max-w-[560px] grid-cols-4 gap-2">
          {Array.from({ length: 8 }, (_, i) => <Pixels key={i} data={images && images[i]} label={`${names[Number(cls)]}, w = ${w}, seed ${i}`} />)}
        </div>
      </div>
      <ModelStatus loaded={loaded} t={t} />
    </Figure>
  );
}
