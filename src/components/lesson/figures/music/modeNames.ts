// The names of the modes in the reader's language.

import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import type { ModeId } from "./harmony";

export const modeName = (t: TrackTranslations | undefined, id: ModeId) => ({
  ionian: tx(t, "figMus_modIonian", "Ionian"),
  dorian: tx(t, "figMus_modDorian", "Dorian"),
  phrygian: tx(t, "figMus_modPhrygian", "Phrygian"),
  lydian: tx(t, "figMus_modLydian", "Lydian"),
  mixolydian: tx(t, "figMus_modMixolydian", "Mixolydian"),
  aeolian: tx(t, "figMus_modAeolian", "Aeolian"),
  locrian: tx(t, "figMus_modLocrian", "Locrian"),
})[id];
