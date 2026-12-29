// /pt/explore/chaos: a full-screen experience (src/lib/explore/experiences.ts)

import ChaosExperience from "@/components/explore/chaos/ChaosExperience";
import { exploreMetadata, ExploreRoute } from "@/lib/explore/routes";

export const metadata = exploreMetadata("chaos", "pt");

export default function ChaosPage() {
  return <ExploreRoute id="chaos" lang="pt"><ChaosExperience /></ExploreRoute>;
}
