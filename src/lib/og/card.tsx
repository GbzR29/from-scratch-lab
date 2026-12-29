// src/lib/og/card.tsx
// The link-preview image (Open Graph, 1200×630) of every page, in the
// site's look: a card on warm paper with a line of labels on top, the track's
// drawn glyph (or the mark), a bold title, and the name at the bottom. Pages call the builders in ./cards.tsx; this file only
// draws. ImageResponse cannot read CSS variables, so colours are literals here
// (the home page's light tokens, src/styles/home.css).

import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Mark } from "@/components/brand/Mark";
import { TrackGlyph } from "@/components/brand/TrackGlyph";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const PAPER = "#faf9f5";
const SHEET = "#fffefa";
const INK = "#191a18";
const MUTED = "#55554f";
const PENCIL = "#f95621";
const PENCIL_TEXT = "#b93a0e";
const LINE = "#dbdad3";
const TINT = "#fdeee4";

export interface OgCard {
  /** Small mono line above the title ("learn / OpenGL 4.6"). */
  eyebrow: string;
  title: string;
  /** Mono title (function names) instead of DM Sans. */
  monoTitle?: boolean;
  /** One line under the title ("lesson 4 of 70 · 10 min read"). */
  detail?: string;
  /** Right side of the footer ("free interactive course"). */
  footer: string;
  /** Catalog id of the track whose glyph is drawn; the mark when absent. */
  glyph?: string;
}

// Fonts are read once per server instance
let assets: Promise<{ sans: Buffer; mono: Buffer }> | undefined;
function loadAssets() {
  assets ??= Promise.all([
    readFile(join(process.cwd(), "src/assets/fonts/DMSans_700Bold.ttf")),
    readFile(join(process.cwd(), "src/assets/fonts/DMMono_400Regular.ttf")),
  ]).then(([sans, mono]) => ({ sans, mono }));
  return assets;
}

/** Long titles get smaller type so they still fit in three lines. */
function titleSize(title: string, mono: boolean): number {
  const n = title.length * (mono ? 1.25 : 1);
  if (n <= 20) return 84;
  if (n <= 38) return 68;
  if (n <= 62) return 56;
  return 46;
}

export async function renderOgCard(card: OgCard): Promise<ImageResponse> {
  const { sans, mono } = await loadAssets();
  const glyphColors = { accent: PENCIL, bg: TINT };
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", padding: 36,
          backgroundColor: PAPER,
          fontFamily: "DM Mono",
          color: INK,
        }}
      >
        <div style={{ flex: 1, display: "flex", flexDirection: "column", border: `2px solid ${LINE}`, borderRadius: 28, overflow: "hidden", backgroundColor: SHEET }}>
          {/* ── Label strip ── */}
          <div
            style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "14px 24px", borderBottom: `2px solid ${LINE}`,
              fontSize: 22,
            }}
          >
            <span style={{ color: PENCIL_TEXT }}>{card.eyebrow}</span>
            <span style={{ color: MUTED }}>fromscratchlab.com</span>
          </div>

          {/* ── Glyph + title ── */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "0 40px" }}>
            <div
              style={{
                width: 200, height: 200, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                borderRadius: 20, backgroundColor: TINT, marginRight: 44, color: INK,
              }}
            >
              {card.glyph
                ? <TrackGlyph id={card.glyph} size={150} colors={glyphColors} />
                : <Mark size={150} accent={PENCIL} />}
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  fontFamily: card.monoTitle ? "DM Mono" : "DM Sans",
                  fontSize: titleSize(card.title, !!card.monoTitle),
                  lineHeight: 1.08,
                  fontWeight: card.monoTitle ? 400 : 700,
                  letterSpacing: card.monoTitle ? 0 : -2.5,
                }}
              >
                {card.title}
              </div>
              {card.detail && (
                <div style={{ display: "flex", marginTop: 22, fontSize: 24, color: MUTED }}>{card.detail}</div>
              )}
            </div>
          </div>

          {/* ── Title block ── */}
          <div style={{ display: "flex", borderTop: `2px solid ${LINE}`, fontSize: 20 }}>
            <div style={{ display: "flex", alignItems: "center", padding: "12px 22px", borderRight: `2px solid ${LINE}`, color: INK }}>
              <Mark size={40} accent={PENCIL} />
              <span style={{ fontFamily: "DM Sans", fontWeight: 700, letterSpacing: -1.2, fontSize: 28, marginLeft: 14 }}>From Scratch Lab</span>
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "12px 22px", color: MUTED }}>{card.footer}</div>
            <div style={{ width: 64, display: "flex", borderLeft: `2px solid ${LINE}`, backgroundColor: PENCIL }} />
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "DM Sans", data: sans, style: "normal", weight: 700 },
        { name: "DM Mono", data: mono, style: "normal", weight: 400 },
      ],
    },
  );
}
