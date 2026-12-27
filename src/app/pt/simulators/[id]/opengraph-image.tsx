// app/pt/simulators/[id]/opengraph-image.tsx — one simulator in Portuguese
// Link-preview image (see src/lib/og/card.tsx).

import { OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og/card";
import { simulatorImage } from "@/lib/og/cards";

export const alt = "Prévia do simulador";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  return simulatorImage(await params, "pt");
}
