// Link-preview image (see src/lib/og/card.tsx).

import { OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og/card";
import { exploreImage } from "@/lib/og/cards";

export const alt = "Um minuto até o centro de um buraco negro";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return exploreImage("black-hole", "pt");
}
