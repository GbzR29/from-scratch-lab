// /pt/explore/deck: a full-screen experience (src/lib/explore/experiences.ts)

import DeckExperience from "@/components/explore/deck/DeckExperience";
import { exploreMetadata, ExploreRoute } from "@/lib/explore/routes";

export const metadata = exploreMetadata("deck", "pt");

export default function DeckPage() {
  return <ExploreRoute id="deck" lang="pt"><DeckExperience /></ExploreRoute>;
}
