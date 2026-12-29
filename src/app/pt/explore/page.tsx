// /pt/explore: every full-screen experience (src/lib/explore/routes.tsx)

import { ExploreIndexRoute, exploreIndexMetadata } from "@/lib/explore/routes";

export const metadata = exploreIndexMetadata("pt");

export default function PtExplorePage() {
  return <ExploreIndexRoute lang="pt" />;
}
