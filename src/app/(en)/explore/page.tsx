// /explore: every full-screen experience (src/lib/explore/routes.tsx)

import { ExploreIndexRoute, exploreIndexMetadata } from "@/lib/explore/routes";

export const metadata = exploreIndexMetadata("en");

export default function ExplorePage() {
  return <ExploreIndexRoute lang="en" />;
}
