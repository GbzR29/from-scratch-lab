// /explore/gpu: a full-screen experience (src/lib/explore/experiences.ts)

import GpuExperience from "@/components/explore/gpu/GpuExperience";
import { exploreMetadata, ExploreRoute } from "@/lib/explore/routes";

export const metadata = exploreMetadata("gpu", "en");

export default function GpuPage() {
  return <ExploreRoute id="gpu" lang="en"><GpuExperience /></ExploreRoute>;
}
