// /explore/black-hole: a full-screen experience (src/lib/explore/experiences.ts)

import FallExperience from "@/components/explore/blackhole/FallExperience";
import { exploreMetadata, ExploreRoute } from "@/lib/explore/routes";

export const metadata = exploreMetadata("black-hole", "en");

export default function BlackHolePage() {
  return <ExploreRoute id="black-hole" lang="en"><FallExperience /></ExploreRoute>;
}
