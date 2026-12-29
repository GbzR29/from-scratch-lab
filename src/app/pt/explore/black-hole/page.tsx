// /pt/explore/black-hole: a full-screen experience (src/lib/explore/experiences.ts)

import FallExperience from "@/components/explore/blackhole/FallExperience";
import { exploreMetadata, ExploreRoute } from "@/lib/explore/routes";

export const metadata = exploreMetadata("black-hole", "pt");

export default function BlackHolePage() {
  return <ExploreRoute id="black-hole" lang="pt"><FallExperience /></ExploreRoute>;
}
