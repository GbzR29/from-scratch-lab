// app/pt/simulators/opengraph-image.tsx — the simulators in Portuguese
// Link-preview image (see src/lib/og/card.tsx).

import { OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og/card";
import { simulatorsImage } from "@/lib/og/cards";

export const alt = "Prévia do simulador";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return simulatorsImage("pt");
}
