// /explore/chaos: a full-screen experience (src/lib/explore/experiences.ts)

import ChaosExperience from "@/components/explore/chaos/ChaosExperience";
import { exploreMetadata, ExploreRoute } from "@/lib/explore/routes";

export const metadata = exploreMetadata("chaos", "en");

export default function ChaosPage() {
  return <ExploreRoute id="chaos" lang="en"><ChaosExperience /></ExploreRoute>;
}
