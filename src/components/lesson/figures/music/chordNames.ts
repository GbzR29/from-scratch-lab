// The names of the chord qualities in the reader's language.

import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import type { ChordQ } from "./harmony";

export const chordName = (t: TrackTranslations | undefined, q: ChordQ) => ({
  maj: tx(t, "figMus_chbMaj", "major"),
  min: tx(t, "figMus_chbMin", "minor"),
  dim: tx(t, "figMus_chbDim", "diminished"),
  aug: tx(t, "figMus_chbAug", "augmented"),
  maj7: tx(t, "figMus_chbMaj7", "major seventh"),
  dom7: tx(t, "figMus_chbDom7", "dominant seventh"),
  min7: tx(t, "figMus_chbMin7", "minor seventh"),
  hdim7: tx(t, "figMus_chbHdim7", "half-diminished"),
  dim7: tx(t, "figMus_chbDim7", "diminished seventh"),
})[q];
