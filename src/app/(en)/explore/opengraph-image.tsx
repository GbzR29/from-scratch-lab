// Link-preview image (see src/lib/og/card.tsx).

import { OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og/card";
import { exploreIndexImage } from "@/lib/og/cards";

export const alt = "One-minute experiences";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return exploreIndexImage("en");
}
