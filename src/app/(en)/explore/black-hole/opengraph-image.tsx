// Link-preview image (see src/lib/og/card.tsx).

import { OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og/card";
import { exploreImage } from "@/lib/og/cards";

export const alt = "One minute to the centre of a black hole";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return exploreImage("black-hole", "en");
}
