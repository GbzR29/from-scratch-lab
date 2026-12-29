// /explore/random: a full-screen experience (src/lib/explore/experiences.ts)

import RandomExperience from "@/components/explore/random/RandomExperience";
import { exploreMetadata, ExploreRoute } from "@/lib/explore/routes";

export const metadata = exploreMetadata("random", "en");

export default function RandomPage() {
  return <ExploreRoute id="random" lang="en"><RandomExperience /></ExploreRoute>;
}
